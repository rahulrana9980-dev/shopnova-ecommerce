import Product from '../models/Product.js';
import Wishlist from '../models/Wishlist.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

async function getPopulatedWishlist(userId) {
  let wishlist = await Wishlist.findOne({ userId }).populate({
    path: 'productIds',
    populate: { path: 'categoryId', select: 'name slug' },
  });
  if (!wishlist) {
    wishlist = await Wishlist.create({ userId, productIds: [] });
  }
  return wishlist;
}

export const getWishlist = asyncHandler(async (req, res) => {
  const wishlist = await getPopulatedWishlist(req.user._id);
  const products = (wishlist.productIds || []).filter(Boolean);

  res.json({
    success: true,
    products,
  });
});

export const toggleWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.body;
  if (!productId) {
    throw new ApiError(400, 'Product ID is required.');
  }

  const product = await Product.findById(productId);
  if (!product) {
    throw new ApiError(404, 'Product not found.');
  }

  let wishlist = await Wishlist.findOne({ userId: req.user._id });
  if (!wishlist) {
    wishlist = new Wishlist({ userId: req.user._id, productIds: [] });
  }

  const exists = wishlist.productIds.some(
    (id) => String(id) === String(productId)
  );

  if (exists) {
    wishlist.productIds = wishlist.productIds.filter(
      (id) => String(id) !== String(productId)
    );
  } else {
    wishlist.productIds.push(productId);
  }

  await wishlist.save();
  const populated = await getPopulatedWishlist(req.user._id);

  res.json({
    success: true,
    added: !exists,
    message: exists ? 'Removed from wishlist.' : 'Saved to wishlist.',
    products: (populated.productIds || []).filter(Boolean),
  });
});

export const removeFromWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const wishlist = await Wishlist.findOneAndUpdate(
    { userId: req.user._id },
    { $pull: { productIds: productId } },
    { new: true }
  ).populate({
    path: 'productIds',
    populate: { path: 'categoryId', select: 'name slug' },
  });

  res.json({
    success: true,
    message: 'Removed from wishlist.',
    products: (wishlist?.productIds || []).filter(Boolean),
  });
});
