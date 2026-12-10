const jwt = require('jsonwebtoken');
const User = require('../Models/User');

// 1. PROTECT ROUTE MIDDLEWARE
const protect = async (req, res, next) => {
    let token;

    // Check karein ke header mein authorization token hai ya nahi
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            // Token ko 'Bearer <token>' se alag karein
            token = req.headers.authorization.split(' ')[1];

            // Token verify karein
            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            // User ko database se dhoondein aur password chor kar baki data req.user mein save karein
            req.user = await User.findById(decoded.id).select('-password');

            if (!req.user) {
                return res.status(401).json({ message: 'Not authorized, user not found' });
            }

            // Agar sab sahi hai toh return next() karein taake function wahin ruk jaye aur agla kaam shuru ho
            return next();

        } catch (error) {
            if (['JsonWebTokenError', 'TokenExpiredError', 'NotBeforeError'].includes(error.name)) {
                return res.status(401).json({ message: 'Not authorized, token failed' });
            }
            return res.status(503).json({ message: 'Account verification is temporarily unavailable. Please try again.' });
        }
    }

    // Agar token bheja hi nahi gaya (if block chalay bina hi aagye)
    if (!token) {
        return res.status(401).json({ message: 'Not authorized, no token' });
    }
};

// 2. ADMIN ROLE MIDDLEWARE
const admin = (req, res, next) => {
    // req.user ka data pehle wale protect middleware se aata hai
    if (req.user && req.user.role === 'admin') {
        return next(); // Return next() is standard practice
    } else {
        return res.status(403).json({ message: 'Not authorized as an admin' });
    }
};

module.exports = { protect, admin };
