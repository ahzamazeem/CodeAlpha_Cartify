const express = require('express');
const router = express.Router();
const { registerUser, loginUser } = require('../Controllers/AuthController');
const { protect } = require('../Middleware/AuthMiddleware');

router.post('/register', registerUser);
router.post('/login', loginUser);
router.get('/me', protect, (req, res) => {
    const { _id, name, email, role, profileImage } = req.user;
    res.json({ _id, name, email, role, profileImage: profileImage || '' });
});

module.exports = router;
