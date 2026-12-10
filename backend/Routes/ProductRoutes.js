const express = require('express');
const router = express.Router();
const { getProducts, getProductById, createProduct, updateProduct, deleteProduct } = require('../Controllers/ProductController');
const { protect, admin } = require('../Middleware/AuthMiddleware');
const upload = require('../Config/CloudinaryConfig'); // Cloudinary/Multer config

// Review route for nesting
const reviewRouter = require('./ReviewRoutes');
router.use('/:id/reviews', reviewRouter);

router.route('/')
    .get(getProducts)
    // Create Product with Multiple Images
    .post(protect, admin, upload.array('images', 5), (req, res, next) => {
        if (req.files && req.files.length > 0) {
            req.body.images = req.files.map(file => file.path); // Saari images ke URLs ki array bana di
        }
        next();
    }, createProduct);

router.route('/:id')
    .get(getProductById)
    // Update Product with Multiple Images
    .put(protect, admin, upload.array('images', 5), (req, res, next) => {
        if (req.files && req.files.length > 0) {
            req.body.images = req.files.map(file => file.path); // Agar nayi images aayin toh array body mein insert kar di
        }
        next();
    }, updateProduct)
    .delete(protect, admin, deleteProduct);

module.exports = router;
