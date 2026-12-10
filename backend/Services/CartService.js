const Cart = require('../Models/Cart');
const Product = require('../Models/Product');

const cartError = (message, status = 400) => Object.assign(new Error(message), { status });
const idOf = (value) => String(value?._id || value);

// A version check makes each change atomic without requiring MongoDB transactions.
const createCartService = (CartModel, ProductModel) => {
  const read = (user) => CartModel.findOne({ user }).select('+processedOrders').lean();

  const ensureCart = async (user) => {
    try {
      await CartModel.updateOne(
        { user },
        { $setOnInsert: { user, items: [], totalPrice: 0, __v: 0 } },
        { upsert: true, setDefaultsOnInsert: true }
      );
    } catch (error) {
      if (error.code !== 11000) throw error;
    }
  };

  const productsFor = async (items) => {
    if (!items.length) return new Map();
    const products = await ProductModel.find({ _id: { $in: items.map((item) => item.product) } })
      .populate('category', 'name slug').lean();
    return new Map(products.map((product) => [idOf(product), product]));
  };

  const present = async (cart) => {
    if (!cart) return { items: [], totalPrice: 0 };
    const products = await productsFor(cart.items);
    const items = cart.items.flatMap((item) => {
      const product = products.get(idOf(item.product));
      return product ? [{ ...item, product }] : [];
    });
    const { processedOrders, __v, ...safeCart } = cart;
    return {
      ...safeCart,
      items,
      totalPrice: items.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
    };
  };

  const change = async (user, mutate, { create = false, orderId } = {}) => {
    if (create) await ensureCart(user);
    for (let attempt = 0; attempt < 12; attempt += 1) {
      const cart = await read(user);
      if (!cart) return { items: [], totalPrice: 0 };
      if (orderId && cart.processedOrders?.some((id) => idOf(id) === idOf(orderId))) {
        return present(cart);
      }
      const products = await productsFor(cart.items);
      const items = cart.items.filter((item) => products.has(idOf(item.product)))
        .map((item) => ({ ...item, product: item.product?._id || item.product }));
      await mutate(items);
      const currentProducts = await productsFor(items);
      const validItems = items.filter((item) => currentProducts.has(idOf(item.product)));
      const totalPrice = validItems.reduce((sum, item) => sum + currentProducts.get(idOf(item.product)).price * item.quantity, 0);
      const update = {
        $set: { items: validItems, totalPrice },
        $inc: { __v: 1 },
        ...(orderId ? { $addToSet: { processedOrders: orderId } } : {}),
      };
      const result = await CartModel.updateOne({ _id: cart._id, __v: cart.__v ?? null }, update);
      if (result.modifiedCount === 1) return present(await read(user));
    }
    throw cartError('Your cart changed while saving. Please try again.', 409);
  };

  const checkProduct = async (productId, quantity) => {
    const product = await ProductModel.findById(productId).lean();
    if (!product) throw cartError('Product not found.', 404);
    if (!Number.isSafeInteger(quantity) || quantity > product.stock) throw cartError('Requested quantity exceeds available stock.');
  };

  return {
    get: async (user) => present(await read(user)),
    add: (user, productId, quantity) => change(user, async (items) => {
      const existing = items.find((item) => idOf(item.product) === idOf(productId));
      const nextQuantity = (existing?.quantity || 0) + quantity;
      await checkProduct(productId, nextQuantity);
      if (existing) existing.quantity = nextQuantity;
      else items.push({ product: productId, quantity });
    }, { create: true }),
    setQuantity: (user, productId, quantity) => change(user, async (items) => {
      const item = items.find((entry) => idOf(entry.product) === idOf(productId));
      if (!item) throw cartError('Item not found in cart.', 404);
      await checkProduct(productId, quantity);
      item.quantity = quantity;
    }),
    remove: (user, productId) => change(user, (items) => {
      const remaining = items.filter((item) => idOf(item.product) !== idOf(productId));
      items.splice(0, items.length, ...remaining);
    }),
    clear: (user) => change(user, (items) => { items.length = 0; }),
    removePurchased: (user, orderId, purchasedItems) => change(user, (items) => {
      const purchased = new Map();
      for (const item of purchasedItems) {
        const id = idOf(item.product);
        purchased.set(id, (purchased.get(id) || 0) + item.quantity);
      }
      for (const item of items) item.quantity -= purchased.get(idOf(item.product)) || 0;
      const remaining = items.filter((item) => item.quantity > 0);
      items.splice(0, items.length, ...remaining);
    }, { orderId }),
  };
};

module.exports = { ...createCartService(Cart, Product), createCartService };
