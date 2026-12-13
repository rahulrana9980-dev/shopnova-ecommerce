import mongoose from 'mongoose';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { toSlug } from '../utils/slugify.js';

export const getCategories = asyncHandler(async (req, res) => {
  const includeInactive =
    req.query.includeInactive === 'true' && req.user?.role === 'admin';
  const filter = includeInactive ? {} : { isActive: true };

  const categories = await Category.find(filter).sort({ name: 1 });

  // Attach product counts for active products
  const counts = await Product.aggregate([
    { $match: { status: 'active' } },
    { $group: { _id: '$categoryId', count: { $sum: 1 } } },
  ]);
  const countMap = new Map(counts.map((c) => [String(c._id), c.count]));

  const data = categories.map((cat) => ({
    ...cat.toObject(),
    productCount: countMap.get(String(cat._id)) || 0,
  }));

  res.json({
    success: true,
    categories: data,
  });
});

export const getCategoryByIdentifier = asyncHandler(async (req, res) => {
  const { identifier } = req.params;
  const query = mongoose.Types.ObjectId.isValid(identifier)
    ? { _id: identifier }
    : { slug: identifier.toLowerCase() };

  const category = await Category.findOne(query);
  if (!category) {
    throw new ApiError(404, 'Category not found.');
  }

  res.json({
    success: true,
    category,
  });
});

export const createCategory = asyncHandler(async (req, res) => {
  const { name, description, image, isActive } = req.body;
  if (!name || !name.trim()) {
    throw new ApiError(400, 'Category name is required.');
  }

  const slug = toSlug(req.body.slug || name);
  const existing = await Category.findOne({ $or: [{ slug }, { name: name.trim() }] });
  if (existing) {
    throw new ApiError(409, 'A category with this name or slug already exists.');
  }

  const category = await Category.create({
    name: name.trim(),
    slug,
    description: description ? String(description).trim() : '',
    image: image ? String(image).trim() : '',
    isActive: isActive !== undefined ? Boolean(isActive) : true,
  });

  res.status(201).json({
    success: true,
    message: 'Category created successfully.',
    category,
  });
});

export const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) {
    throw new ApiError(404, 'Category not found.');
  }

  const { name, description, image, isActive } = req.body;
  if (name !== undefined) {
    if (!String(name).trim()) {
      throw new ApiError(400, 'Category name cannot be empty.');
    }
    category.name = String(name).trim();
    category.slug = toSlug(req.body.slug || name);
  }
  if (description !== undefined) category.description = String(description).trim();
  if (image !== undefined) category.image = String(image).trim();
  if (isActive !== undefined) category.isActive = Boolean(isActive);

  await category.save();

  res.json({
    success: true,
    message: 'Category updated successfully.',
    category,
  });
});

export const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) {
    throw new ApiError(404, 'Category not found.');
  }

  const linkedProducts = await Product.countDocuments({ categoryId: category._id });
  if (linkedProducts > 0) {
    throw new ApiError(
      400,
      `Cannot delete category while ${linkedProducts} product(s) are assigned to it. Reassign or delete those products first.`
    );
  }

  await category.deleteOne();

  res.json({
    success: true,
    message: 'Category deleted successfully.',
  });
});
