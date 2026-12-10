const mongoose = require('mongoose');
const cartService = require('../Services/CartService');

const handle = (action) => async (req, res) => {
  try {
    res.json(await action(req));
  } catch (error) {
    res.status(error.status || 500).json({ message: error.message });
  }
};

const validateItem = (productId, quantity) => {
  if (!mongoose.Types.ObjectId.isValid(productId)) {
    throw Object.assign(new Error('A valid product is required.'), { status: 400 });
  }
  if (quantity !== undefined && (!Number.isSafeInteger(quantity) || quantity < 1)) {
    throw Object.assign(new Error('Quantity must be a positive whole number.'), { status: 400 });
  }
};

const getCart = handle((req) => cartService.get(req.user._id));
const addToCart = handle((req) => {
  const { productId } = req.body;
  const quantity = Number(req.body.quantity ?? 1);
  validateItem(productId, quantity);
  return cartService.add(req.user._id, productId, quantity);
});
const updateCartQuantity = handle((req) => {
  const { productId } = req.body;
  const quantity = Number(req.body.quantity);
  validateItem(productId, quantity);
  return cartService.setQuantity(req.user._id, productId, quantity);
});
const removeFromCart = handle((req) => {
  validateItem(req.params.productId);
  return cartService.remove(req.user._id, req.params.productId);
});
const clearCart = handle((req) => cartService.clear(req.user._id));

module.exports = { getCart, addToCart, updateCartQuantity, removeFromCart, clearCart };
