import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

function normalizeVariant(variant = {}) {
  return {
    size: variant?.size ? String(variant.size).trim() : '',
    color: variant?.color ? String(variant.color).trim() : '',
  };
}

function buildCartResponse(cart) {
  const validItems = (cart?.items || []).filter((item) => item.productId);
  const subtotal = validItems.reduce(
    (sum, item) => sum + Number(item.productId.price) * item.quantity,
    0
  );
  const itemCount = validItems.reduce((sum, item) => sum + item.quantity, 0);

  return {
    items: validItems,
    itemCount,
    subtotal: Number(subtotal.toFixed(2)),
  };
}

async function getPopulatedCart(userId) {
  let cart = await Cart.findOne({ userId }).populate({
    path: 'items.productId',
    select: 'name slug price images stock variants status',
  });
  if (!cart) {
    cart = await Cart.create({ userId, items: [] });
  }
  return cart;
}

export const getCart = asyncHandler(async (req, res) => {
  const cart = await getPopulatedCart(req.user._id);
  res.json({
    success: true,
    cart: buildCartResponse(cart),
  });
});

export const addToCart = asyncHandler(async (req, res) => {
  const { productId, quantity = 1, variant = {} } = req.body;
  const qty = parseInt(quantity, 10);

  if (!productId) {
    throw new ApiError(400, 'Product ID is required.');
  }
  if (!Number.isInteger(qty) || qty < 1) {
    throw new ApiError(400, 'Quantity must be at least 1.');
  }

  const product = await Product.findById(productId);
  if (!product || product.status !== 'active') {
    throw new ApiError(404, 'Product is not available.');
  }
  if (product.stock < 1) {
    throw new ApiError(400, `${product.name} is currently out of stock.`);
  }

  const normalized = normalizeVariant(variant);

  let cart = await Cart.findOne({ userId: req.user._id });
  if (!cart) {
    cart = new Cart({ userId: req.user._id, items: [] });
  }

  const existingIndex = cart.items.findIndex(
    (item) =>
      String(item.productId) === String(productId) &&
      (item.variant?.size || '') === normalized.size &&
      (item.variant?.color || '') === normalized.color
  );

  if (existingIndex > -1) {
    const newQty = cart.items[existingIndex].quantity + qty;
    if (newQty > product.stock) {
      throw new ApiError(
        400,
        `Only ${product.stock} unit(s) of ${product.name} available in stock.`
      );
    }
    cart.items[existingIndex].quantity = newQty;
  } else {
    if (qty > product.stock) {
      throw new ApiError(
        400,
        `Only ${product.stock} unit(s) of ${product.name} available in stock.`
      );
    }
    cart.items.push({ productId, quantity: qty, variant: normalized });
  }

  await cart.save();
  const populated = await getPopulatedCart(req.user._id);

  res.status(201).json({
    success: true,
    message: 'Added to cart.',
    cart: buildCartResponse(populated),
  });
});

export const updateCartItem = asyncHandler(async (req, res) => {
  const { itemId } = req.params;
  const qty = parseInt(req.body.quantity, 10);

  if (!Number.isInteger(qty)) {
    throw new ApiError(400, 'Quantity must be an integer.');
  }

  const cart = await Cart.findOne({ userId: req.user._id });
  if (!cart) {
    throw new ApiError(404, 'Cart not found.');
  }

  const item = cart.items.id(itemId);
  if (!item) {
    throw new ApiError(404, 'Cart item not found.');
  }

  if (qty <= 0) {
    item.deleteOne();
  } else {
    const product = await Product.findById(item.productId);
    if (!product || product.status !== 'active') {
      throw new ApiError(400, 'This product is no longer available.');
    }
    if (qty > product.stock) {
      throw new ApiError(
        400,
        `Only ${product.stock} unit(s) of ${product.name} available in stock.`
      );
    }
    item.quantity = qty;
  }

  await cart.save();
  const populated = await getPopulatedCart(req.user._id);

  res.json({
    success: true,
    message: qty <= 0 ? 'Item removed from cart.' : 'Cart updated.',
    cart: buildCartResponse(populated),
  });
});

export const removeCartItem = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ userId: req.user._id });
  if (!cart) {
    throw new ApiError(404, 'Cart not found.');
  }

  const item = cart.items.id(req.params.itemId);
  if (!item) {
    throw new ApiError(404, 'Cart item not found.');
  }

  item.deleteOne();
  await cart.save();
  const populated = await getPopulatedCart(req.user._id);

  res.json({
    success: true,
    message: 'Item removed from cart.',
    cart: buildCartResponse(populated),
  });
});

export const clearCart = asyncHandler(async (req, res) => {
  await Cart.findOneAndUpdate(
    { userId: req.user._id },
    { items: [] },
    { upsert: true }
  );

  res.json({
    success: true,
    message: 'Cart cleared.',
    cart: { items: [], itemCount: 0, subtotal: 0 },
  });
});
