const express = require('express');
const router = express.Router();
const { getCart, addToCart, removeFromCart, updateCartQuantity, clearCart } = require('../Controllers/CartController');
const { protect } = require('../Middleware/AuthMiddleware');

router.route('/')
    .get(protect, getCart)
    .post(protect, addToCart)
    .delete(protect, clearCart);

router.delete('/:productId', protect, removeFromCart);
router.put('/', protect, updateCartQuantity);

module.exports = router;
