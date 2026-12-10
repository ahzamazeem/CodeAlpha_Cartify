const express = require('express');
const router = express.Router();
const { getUsers, updateProfile } = require('../Controllers/UserController');
const { protect, admin } = require('../Middleware/AuthMiddleware');
const upload = require('../Config/CloudinaryConfig');

router.put('/me', protect, upload.single('profileImage'), updateProfile);
router.get('/', protect, admin, getUsers);

module.exports = router;
