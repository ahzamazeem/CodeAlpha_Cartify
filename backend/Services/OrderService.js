const Order = require('../Models/Order');
const Product = require('../Models/Product');
const cartService = require('./CartService');

const createOrderService = (OrderModel, ProductModel, carts) => {
  const clearPurchasedCart = async (order) => {
    if (order.cartCleared) return;
    await carts.removePurchased(order.user, order._id, order.orderItems);
    await OrderModel.updateOne({ _id: order._id }, { $set: { cartCleared: true } });
    order.cartCleared = true;
  };

  const finishCancellation = async (order) => {
    if (order.orderStatus !== 'Cancelled' || order.stockRestocked) return order;
    if (order.stockReserved) {
      const quantities = new Map();
      for (const item of order.orderItems) {
        const id = String(item.product);
        quantities.set(id, (quantities.get(id) || 0) + item.quantity);
      }
      for (const [product, quantity] of quantities) {
        // The marker and increment commit together in one product document. A
        // retry after a crash or a competing cancellation cannot increment twice.
        await ProductModel.updateOne(
          { _id: product, restockedOrders: { $ne: order._id } },
          { $inc: { stock: quantity }, $addToSet: { restockedOrders: order._id } }
        );
      }
    }
    await OrderModel.updateOne(
      { _id: order._id, orderStatus: 'Cancelled' },
      { $set: { stockRestocked: true } }
    );
    order.stockRestocked = true;
    return order;
  };

  const recoverPendingOrders = async () => {
    const orders = await OrderModel.find({ $or: [
      { orderStatus: 'Cancelled', stockRestocked: false, stockReserved: true },
      { cartCleared: false },
    ] });
    for (const order of orders) {
      try {
        await clearPurchasedCart(order);
        await finishCancellation(order);
      } catch (error) {
        console.error(`Order ${order._id} recovery will retry: ${error.message}`);
      }
    }
  };

  return { clearPurchasedCart, finishCancellation, recoverPendingOrders };
};

module.exports = { ...createOrderService(Order, Product, cartService), createOrderService };
