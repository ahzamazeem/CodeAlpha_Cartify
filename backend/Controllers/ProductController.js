const Product = require("../Models/Product");
const Cart = require("../Models/Cart");
const Wishlist = require("../Models/Wishlist");
const { validateId, validateName, validateCategory, sendCatalogError } = require('../Services/CatalogValidation');

// Get all products
const getProducts = async (req, res) => {
  try {
    const products = await Product.find({}).populate("category", "name slug");
    res.json(products);
  } catch (error) {
    sendCatalogError(res, error);
  }
};

// Get product by ID
const getProductById = async (req, res) => {
  try {
    validateId(req.params.id, 'product');
    const product = await Product.findById(req.params.id).populate("category", "name slug");
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.json(product);
  } catch (error) {
    sendCatalogError(res, error);
  }
};

// Create a product (with Cloudinary images)
const createProduct = async (req, res) => {
  try {
    const { name, slug, description, price, compareAtPrice, category, stock, isFeatured } = req.body;
    validateName(name);
    await validateCategory(category);
    const images = req.files && req.files.length > 0 
      ? req.files.map(file => file.path) 
      : (req.body.images || []);

    const product = new Product({
      name,
      slug: slug || name?.toLowerCase().replace(/\s+/g, "-"),
      description,
      price,
      compareAtPrice,
      category,
      stock,
      images,
      isFeatured,
    });

    const savedProduct = await product.save();
    res.status(201).json({
      success: true,
      message: "Product created successfully",
      data: savedProduct,
    });
  } catch (error) {
    sendCatalogError(res, error);
  }
};

// Update a product (with Cloudinary images)
const updateProduct = async (req, res) => {
  try {
    const { name, slug, description, price, compareAtPrice, category, stock, isFeatured } = req.body;
    validateId(req.params.id, 'product');
    if (name !== undefined) validateName(name);
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    if (category !== undefined) await validateCategory(category);
    if (name !== undefined) product.name = name;
    if (slug) {
      product.slug = slug;
    } else if (name) {
      product.slug = name.toLowerCase().replace(/\s+/g, "-");
    }

    if (description !== undefined) product.description = description;
    if (price !== undefined) product.price = price;
    if (compareAtPrice !== undefined) product.compareAtPrice = compareAtPrice;
    if (category !== undefined) product.category = category;
    if (stock !== undefined) product.stock = stock;
    if (isFeatured !== undefined) product.isFeatured = isFeatured;

    if (req.files && req.files.length > 0) {
      product.images = req.files.map(file => file.path);
    } else if (req.body.images !== undefined) {
      product.images = req.body.images;
    }

    const updatedProduct = await product.save();
    res.json(updatedProduct);
  } catch (error) {
    sendCatalogError(res, error);
  }
};

// Delete a product
const deleteProduct = async (req, res) => {
  try {
    validateId(req.params.id, 'product');
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    await product.deleteOne();

    // Remove from carts
    await Cart.updateMany(
      { 'items.product': product._id },
      { $pull: { items: { product: product._id } }, $inc: { __v: 1 } }
    );

    // Remove from wishlists
    await Wishlist.updateMany({}, { $pull: { products: product._id } });

    res.json({ message: "Product removed" });
  } catch (error) {
    sendCatalogError(res, error);
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
