const Wishlist = require('../Models/Wishlist');
const Product = require('../Models/Product');

// Get user wishlist
const getWishlist = async (req, res) => {
    try {
        let wishlist = await Wishlist.findOne({ user: req.user._id }).populate({
            path: 'products',
            select: 'name slug price compareAtPrice images stock ratings numReviews category',
            populate: { path: 'category', select: 'name slug' },
        });
        if (!wishlist) {
            return res.json({ products: [] });
        }
        res.json(wishlist);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Toggle product in wishlist (Add / Remove)
const toggleWishlist = async (req, res) => {
    try {
        const { productId } = req.body;

        const product = await Product.findById(productId);
        if (!product) {
            return res.status(404).json({ message: 'Product not found.' });
        }

        let wishlist = await Wishlist.findOne({ user: req.user._id });

        if (wishlist) {
            const productIndex = wishlist.products.findIndex(
                (p) => p.toString() === productId
            );

            if (productIndex > -1) {
                // Remove if already exists
                wishlist.products.splice(productIndex, 1);
            } else {
                // Add if not exists
                wishlist.products.push(productId);
            }
        } else {
            // Create new wishlist if none exists
            wishlist = new Wishlist({
                user: req.user._id,
                products: [productId],
            });
        }

        const savedWishlist = await wishlist.save();
        await savedWishlist.populate({
            path: 'products',
            select: 'name slug price compareAtPrice images stock ratings numReviews category',
            populate: { path: 'category', select: 'name slug' },
        });
        res.json({
            success: true,
            message: 'Wishlist updated successfully',
            data: savedWishlist,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getWishlist, toggleWishlist };
