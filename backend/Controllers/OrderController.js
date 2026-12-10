const Order = require('../Models/Order');
const Product = require('../Models/Product');
const mongoose = require('mongoose');
const { clearPurchasedCart, finishCancellation } = require('../Services/OrderService');

// Create a new order
const addOrderItems = async (req, res) => {
    const reservedProducts = [];
    try {
        const { orderItems, shippingAddress, paymentMethod = 'COD' } = req.body;

        if (!Array.isArray(orderItems) || orderItems.length === 0) {
            return res.status(400).json({ message: 'No order items' });
        }

        if (!shippingAddress || ['street', 'city', 'postalCode', 'phone'].some((key) => typeof shippingAddress[key] !== 'string' || !shippingAddress[key].trim())) {
            return res.status(400).json({ message: 'A complete shipping address is required.' });
        }

        if (paymentMethod !== 'COD') {
            return res.status(400).json({ message: 'Cash on delivery is the available payment method.' });
        }

        const quantitiesByProduct = new Map();
        for (const item of orderItems) {
            const quantity = Number(item?.quantity);
            if (!item?.product || !mongoose.Types.ObjectId.isValid(item.product) || !Number.isSafeInteger(quantity) || quantity < 1) {
                return res.status(400).json({ message: 'Each item needs a valid product and a positive whole-number quantity.' });
            }
            const productId = String(item.product);
            quantitiesByProduct.set(productId, (quantitiesByProduct.get(productId) || 0) + quantity);
            if (!Number.isSafeInteger(quantitiesByProduct.get(productId))) {
                return res.status(400).json({ message: 'Requested quantity is too large.' });
            }
        }

        let itemsPrice = 0;
        const formattedOrderItems = [];

        // Verify products and calculate price
        for (const [productId, quantity] of quantitiesByProduct) {
            const product = await Product.findById(productId);
            if (!product) {
                return res.status(404).json({ message: 'Product not found' });
            }

            if (quantity > product.stock) {
                return res.status(400).json({ message: `${product.name} does not have enough stock.` });
            }

            formattedOrderItems.push({
                product: product._id,
                name: product.name,
                quantity,
                price: product.price,
                image: product.images[0] || '',
            });
            itemsPrice += product.price * quantity;
        }

        // Reserve stock only if it is still available, including concurrent orders.
        for (const item of formattedOrderItems) {
            const result = await Product.updateOne(
                { _id: item.product, stock: { $gte: item.quantity } },
                { $inc: { stock: -item.quantity } }
            );
            if (result.modifiedCount !== 1) {
                const stockError = new Error(`${item.name} does not have enough stock.`);
                stockError.status = 400;
                throw stockError;
            }
            reservedProducts.push({ product: item.product, quantity: item.quantity });
        }

        const shippingPrice = itemsPrice >= 15000 ? 0 : 500;
        const totalPrice = itemsPrice + shippingPrice;

        const order = new Order({
            user: req.user._id,
            orderItems: formattedOrderItems,
            shippingAddress,
            paymentMethod,
            itemsPrice,
            shippingPrice,
            totalPrice,
            stockReserved: true,
            cartCleared: false,
        });

        const createdOrder = await order.save();
        reservedProducts.length = 0;
        let cartWarning;
        try {
            await clearPurchasedCart(createdOrder);
        } catch (error) {
            console.error('Order saved; cart cleanup will retry:', error.message);
            cartWarning = 'Your order is confirmed. Your cart will update shortly; do not place the order again.';
        }
        res.status(201).json({
            success: true,
            message: "Order placed successfully",
            data: createdOrder,
            ...(cartWarning ? { cartWarning } : {}),
        });
    } catch (error) {
        for (const reserved of reservedProducts) {
            try {
                await Product.updateOne({ _id: reserved.product }, { $inc: { stock: reserved.quantity } });
            } catch (rollbackError) {
                console.error('Could not restore reserved product stock:', rollbackError.message);
            }
        }
        res.status(error.status || 500).json({ message: error.message });
    }
};

// Get logged-in user's orders
const getMyOrders = async (req, res) => {
    try {
        const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get all orders (Admin)
const getOrders = async (req, res) => {
    try {
        const orders = await Order.find({}).populate('user', 'name email').sort({ createdAt: -1 });
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Update order status (Admin)
const updateOrderStatus = async (req, res) => {
    try {
        const { orderStatus } = req.body;
        const allowedStatuses = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
        
        if (!allowedStatuses.includes(orderStatus)) {
            return res.status(400).json({ message: 'Invalid order status.' });
        }

        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ message: 'A valid order is required.' });
        }

        const order = await Order.findById(req.params.id);
        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }

        if (order.orderStatus === orderStatus) {
            return res.json(await finishCancellation(order));
        }

        if (order.orderStatus === 'Cancelled' || order.orderStatus === 'Delivered') {
            return res.status(400).json({ message: `A ${order.orderStatus.toLowerCase()} order cannot be changed.` });
        }

        const changes = { orderStatus };
        if (orderStatus === 'Delivered') {
            changes.isDelivered = true;
            changes.deliveredAt = new Date();
            changes.isPaid = true;
            changes.paidAt = new Date();
        }

        const updatedOrder = await Order.findOneAndUpdate(
            { _id: order._id, orderStatus: order.orderStatus },
            { $set: changes },
            { new: true, runValidators: true }
        );
        if (!updatedOrder) {
            return res.status(409).json({ message: 'This order was updated by another request. Refresh and try again.' });
        }
        res.json(await finishCancellation(updatedOrder));
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { addOrderItems, getMyOrders, getOrders, updateOrderStatus };
