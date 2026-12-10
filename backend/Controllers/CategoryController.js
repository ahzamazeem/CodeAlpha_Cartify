const Category = require("../Models/Category");
const Product = require("../Models/Product");
const { validateId, validateName, sendCatalogError } = require('../Services/CatalogValidation');

const getCategories = async (req, res) => {
  try {
    const categories = await Category.find({});
    res.status(200).json({
      success: true,
      count: categories.length,
      data: categories,
    });
  } catch (error) {
    sendCatalogError(res, error);
  }
};

const createCategory = async (req, res) => {
  try {
    const { name, slug, image } = req.body;
    validateName(name);
    const category = new Category({
      name,
      slug: slug || name?.toLowerCase().replace(/\s+/g, "-"),
      image,
    });

    const savedCategory = await category.save();
    res.status(201).json({
      success: true,
      message: "Category created successfully",
      data: savedCategory,
    });
  } catch (error) {
    sendCatalogError(res, error);
  }
};

// Update a category
const updateCategory = async (req, res) => {
  try {
    const { name, slug, image } = req.body;
    validateId(req.params.id, 'category');
    if (name !== undefined) validateName(name);
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }

    if (name !== undefined) category.name = name;
    if (slug) {
      category.slug = slug;
    } else if (name) {
      category.slug = name.toLowerCase().replace(/\s+/g, "-");
    }

    if (image !== undefined) category.image = image;

    const updatedCategory = await category.save();
    res.json(updatedCategory);
  } catch (error) {
    sendCatalogError(res, error);
  }
};

// Delete a category
const deleteCategory = async (req, res) => {
  try {
    validateId(req.params.id, 'category');
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }

    const productExists = await Product.exists({ category: category._id });
    if (productExists) {
      return res
        .status(409)
        .json({ message: "Move this category's products before deleting it." });
    }

    await category.deleteOne();
    res.json({ message: "Category removed" });
  } catch (error) {
    sendCatalogError(res, error);
  }
};

module.exports = {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
};
