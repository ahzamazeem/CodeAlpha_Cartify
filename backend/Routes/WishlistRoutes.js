const express = require('express');
const router = express.Router();
const { getWishlist, toggleWishlist } = require('../Controllers/WishlistController');
const { protect } = require('../Middleware/AuthMiddleware');

router.route('/')
    .get(protect, getWishlist)
    .post(protect, toggleWishlist);

module.exports = router;