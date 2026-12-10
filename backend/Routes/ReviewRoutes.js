const express = require('express');
const router = express.Router({ mergeParams: true }); // Product ID transfer karne ke liye perfect hai
const { createProductReview, getProductReviews } = require('../Controllers/ReviewController');
const { protect } = require('../Middleware/AuthMiddleware');

// Ab yahan URL automatic '/' ka matlab '/api/products/:id/reviews' ban jayega
router.route('/')
    .get(getProductReviews)
    .post(protect, createProductReview);

module.exports = router;
