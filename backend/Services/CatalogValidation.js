const mongoose = require('mongoose');
const Category = require('../Models/Category');

const badRequest = (message) => Object.assign(new Error(message), { status: 400 });

const validateId = (id, name) => {
  if (typeof id !== 'string' || !mongoose.Types.ObjectId.isValid(id)) {
    throw badRequest(`A valid ${name} is required.`);
  }
};

const validateCategory = async (id) => {
  validateId(id, 'category');
  if (!await Category.exists({ _id: id })) {
    throw badRequest('This category no longer exists. Choose another category.');
  }
};

const validateName = (name) => {
  if (typeof name !== 'string' || !name.trim()) {
    throw badRequest('A name is required.');
  }
};

const sendCatalogError = (res, error) => {
  if (error.code === 11000) {
    return res.status(409).json({ message: 'This name or slug is already in use. Choose a different one.' });
  }
  if (error.name === 'ValidationError' || error.name === 'CastError') {
    const message = error.name === 'ValidationError'
      ? Object.values(error.errors).map((item) => item.message).join(' ')
      : 'One of the supplied values is invalid.';
    return res.status(400).json({ message });
  }
  return res.status(error.status || 500).json({ message: error.message });
};

module.exports = { validateId, validateName, validateCategory, sendCatalogError };
