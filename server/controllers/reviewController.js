import Product from '../models/Product.js';
import Review from '../models/Review.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

async function recalculateProductRating(productId) {
  const stats = await Review.aggregate([
    { $match: { productId } },
    {
      $group: {
        _id: '$productId',
        avgRating: { $avg: '$rating' },
        count: { $sum: 1 },
      },
    },
  ]);

  if (stats.length > 0) {
    await Product.findByIdAndUpdate(productId, {
      ratingAverage: Number(stats[0].avgRating.toFixed(1)),
      reviewCount: stats[0].count,
    });
  } else {
    await Product.findByIdAndUpdate(productId, {
      ratingAverage: 0,
      reviewCount: 0,
    });
  }
}

export const getProductReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ productId: req.params.productId })
    .populate('userId', 'name')
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    reviews,
  });
});

export const upsertReview = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const { rating, comment } = req.body;

  const product = await Product.findById(productId);
  if (!product) {
    throw new ApiError(404, 'Product not found.');
  }

  const numericRating = Number(rating);
  if (!numericRating || numericRating < 1 || numericRating > 5) {
    throw new ApiError(400, 'Rating must be between 1 and 5.');
  }
  if (!comment || String(comment).trim().length < 5) {
    throw new ApiError(400, 'Review comment must be at least 5 characters.');
  }

  const review = await Review.findOneAndUpdate(
    { userId: req.user._id, productId: product._id },
    {
      rating: numericRating,
      comment: String(comment).trim(),
    },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
  ).populate('userId', 'name');

  await recalculateProductRating(product._id);

  res.status(201).json({
    success: true,
    message: 'Review saved.',
    review,
  });
});

export const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) {
    throw new ApiError(404, 'Review not found.');
  }

  const isOwner = String(review.userId) === String(req.user._id);
  if (!isOwner && req.user.role !== 'admin') {
    throw new ApiError(403, 'You are not allowed to delete this review.');
  }

  const productId = review.productId;
  await review.deleteOne();
  await recalculateProductRating(productId);

  res.json({
    success: true,
    message: 'Review deleted.',
  });
});
