const express = require('express');
const router = express.Router();
const { addOrderItems, getMyOrders, getOrders, updateOrderStatus } = require('../Controllers/OrderController');
const { protect, admin } = require('../Middleware/AuthMiddleware');

router.route('/')
    .post(protect, addOrderItems)
    .get(protect, admin, getOrders); // Admin saare orders dekh sakta hai

router.get('/myorders', protect, getMyOrders); // Logged-in user apne orders dekhega
router.put('/:id/status', protect, admin, updateOrderStatus); // Admin order status update karega

module.exports = router;