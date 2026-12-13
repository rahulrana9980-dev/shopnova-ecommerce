import mongoose from 'mongoose';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import Review from '../models/Review.js';
import Cart from '../models/Cart.js';
import Wishlist from '../models/Wishlist.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { toSlug } from '../utils/slugify.js';

export const getProducts = asyncHandler(async (req, res) => {
  const {
    search,
    category,
    minPrice,
    maxPrice,
    inStock,
    featured,
    status,
    sort = 'newest',
    page = 1,
    limit = 12,
  } = req.query;

  const filter = {};

  if (req.user?.role === 'admin' && status) {
    if (status !== 'all') {
      filter.status = status;
    }
  } else {
    filter.status = 'active';
  }

  if (search && String(search).trim()) {
    const escaped = String(search)
      .trim()
      .replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'i');
    filter.$or = [{ name: regex }, { description: regex }];
  }

  if (category && category !== 'all') {
    if (mongoose.Types.ObjectId.isValid(category)) {
      filter.categoryId = category;
    } else {
      const catDoc = await Category.findOne({ slug: String(category).toLowerCase() });
      if (!catDoc) {
        return res.json({
          success: true,
          products: [],
          pagination: { total: 0, page: 1, limit: Number(limit), pages: 0 },
        });
      }
      filter.categoryId = catDoc._id;
    }
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {};
    if (minPrice !== undefined && minPrice !== '') {
      filter.price.$gte = Number(minPrice);
    }
    if (maxPrice !== undefined && maxPrice !== '') {
      filter.price.$lte = Number(maxPrice);
    }
  }

  if (inStock === 'true') {
    filter.stock = { $gt: 0 };
  }

  if (featured === 'true') {
    filter.isFeatured = true;
  }

  const sortMap = {
    newest: { createdAt: -1 },
    price_asc: { price: 1 },
    price_desc: { price: -1 },
    rating: { ratingAverage: -1, reviewCount: -1 },
  };
  const sortOrder = sortMap[sort] || sortMap.newest;

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(48, Math.max(1, parseInt(limit, 10) || 12));
  const skip = (pageNum - 1) * limitNum;

  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate('categoryId', 'name slug')
      .sort(sortOrder)
      .skip(skip)
      .limit(limitNum),
    Product.countDocuments(filter),
  ]);

  res.json({
    success: true,
    products,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      pages: Math.ceil(total / limitNum),
    },
  });
});

export const getProductByIdentifier = asyncHandler(async (req, res) => {
  const { identifier } = req.params;
  const query = mongoose.Types.ObjectId.isValid(identifier)
    ? { _id: identifier }
    : { slug: identifier.toLowerCase() };

  const product = await Product.findOne(query).populate('categoryId', 'name slug');
  if (!product) {
    throw new ApiError(404, 'Product not found.');
  }

  if (product.status !== 'active' && req.user?.role !== 'admin') {
    throw new ApiError(404, 'Product is not available.');
  }

  const reviews = await Review.find({ productId: product._id })
    .populate('userId', 'name')
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    product,
    reviews,
  });
});

export const createProduct = asyncHandler(async (req, res) => {
  const {
    name,
    description,
    price,
    compareAtPrice,
    images,
    categoryId,
    stock,
    variants,
    status,
    isFeatured,
  } = req.body;

  if (!name || !description || price === undefined || !categoryId) {
    throw new ApiError(400, 'Name, description, price, and category are required.');
  }

  const categoryExists = await Category.findById(categoryId);
  if (!categoryExists) {
    throw new ApiError(400, 'Selected category does not exist.');
  }

  const baseSlug = toSlug(name);
  const slugConflict = await Product.findOne({ slug: baseSlug });
  const slug = slugConflict ? `${baseSlug}-${Date.now().toString(36)}` : baseSlug;

  const imageList = Array.isArray(images)
    ? images.map((s) => String(s).trim()).filter(Boolean)
    : [];

  if (imageList.length === 0) {
    throw new ApiError(400, 'Provide at least one valid product image URL.');
  }

  const product = await Product.create({
    name: String(name).trim(),
    slug,
    description: String(description).trim(),
    price: Number(price),
    compareAtPrice:
      compareAtPrice !== null && compareAtPrice !== '' && compareAtPrice !== undefined
        ? Number(compareAtPrice)
        : null,
    images: imageList,
    categoryId,
    stock: Number(stock ?? 0),
    variants: {
      sizes: Array.isArray(variants?.sizes)
        ? variants.sizes.map((s) => String(s).trim()).filter(Boolean)
        : [],
      colors: Array.isArray(variants?.colors)
        ? variants.colors.map((s) => String(s).trim()).filter(Boolean)
        : [],
    },
    status: status || 'active',
    isFeatured: Boolean(isFeatured),
  });

  const populated = await product.populate('categoryId', 'name slug');

  res.status(201).json({
    success: true,
    message: 'Product created successfully.',
    product: populated,
  });
});

export const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    throw new ApiError(404, 'Product not found.');
  }

  const {
    name,
    description,
    price,
    compareAtPrice,
    images,
    categoryId,
    stock,
    variants,
    status,
    isFeatured,
  } = req.body;

  if (categoryId !== undefined) {
    const categoryExists = await Category.findById(categoryId);
    if (!categoryExists) {
      throw new ApiError(400, 'Selected category does not exist.');
    }
    product.categoryId = categoryId;
  }

  if (name !== undefined) {
    product.name = String(name).trim();
  }
  if (description !== undefined) product.description = String(description).trim();
  if (price !== undefined) product.price = Number(price);
  if (compareAtPrice !== undefined) {
    product.compareAtPrice =
      compareAtPrice === null || compareAtPrice === '' ? null : Number(compareAtPrice);
  }
  if (images !== undefined) {
    const cleanImages = Array.isArray(images)
      ? images.map((s) => String(s).trim()).filter(Boolean)
      : [];
    if (cleanImages.length === 0) {
      throw new ApiError(400, 'At least one image URL is required.');
    }
    product.images = cleanImages;
  }
  if (stock !== undefined) product.stock = Number(stock);
  if (variants !== undefined) {
    product.variants = {
      sizes: Array.isArray(variants.sizes)
        ? variants.sizes.map((s) => String(s).trim()).filter(Boolean)
        : product.variants.sizes,
      colors: Array.isArray(variants.colors)
        ? variants.colors.map((s) => String(s).trim()).filter(Boolean)
        : product.variants.colors,
    };
  }
  if (status !== undefined) product.status = status;
  if (isFeatured !== undefined) product.isFeatured = Boolean(isFeatured);

  await product.save();
  const populated = await product.populate('categoryId', 'name slug');

  res.json({
    success: true,
    message: 'Product updated successfully.',
    product: populated,
  });
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    throw new ApiError(404, 'Product not found.');
  }

  await Promise.all([
    product.deleteOne(),
    Review.deleteMany({ productId: product._id }),
    Cart.updateMany({}, { $pull: { items: { productId: product._id } } }),
    Wishlist.updateMany({}, { $pull: { productIds: product._id } }),
  ]);

  res.json({
    success: true,
    message: 'Product deleted successfully.',
  });
});
