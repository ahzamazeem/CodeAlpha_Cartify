const express = require("express");
const router = express.Router();
const {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} = require("../Controllers/CategoryController");
const { protect, admin } = require("../Middleware/AuthMiddleware");
const upload = require("../Config/CloudinaryConfig");
router
  .route("/")
  .get(getCategories)
  // Create Category with Image
  .post(
    protect,
    admin,
    upload.single("image"),
    (req, res, next) => {
      if (req.file) {
        req.body.image = req.file.path; // Cloudinary secure URL req.body mein insert kiya
      }
      next();
    },
    createCategory,
  );

router
  .route("/:id")
  // Update Category with Image
  .put(
    protect,
    admin,
    upload.single("image"),
    (req, res, next) => {
      if (req.file) {
        req.body.image = req.file.path; // Agar nayi image aayi toh use body mein update kar diya
      }
      next();
    },
    updateCategory,
  )
  .delete(protect, admin, deleteCategory);

module.exports = router;
