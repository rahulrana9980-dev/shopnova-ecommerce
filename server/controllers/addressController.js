import Address from '../models/Address.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getAddresses = asyncHandler(async (req, res) => {
  const addresses = await Address.find({ userId: req.user._id }).sort({
    isDefault: -1,
    createdAt: -1,
  });

  res.json({
    success: true,
    addresses,
  });
});

export const createAddress = asyncHandler(async (req, res) => {
  const { label, fullName, phone, street, city, state, postalCode, country, isDefault } =
    req.body;

  const existingCount = await Address.countDocuments({ userId: req.user._id });
  const shouldBeDefault = Boolean(isDefault) || existingCount === 0;

  if (shouldBeDefault) {
    await Address.updateMany({ userId: req.user._id }, { isDefault: false });
  }

  const address = await Address.create({
    userId: req.user._id,
    label: label || 'Home',
    fullName,
    phone,
    street,
    city,
    state,
    postalCode,
    country: country || 'India',
    isDefault: shouldBeDefault,
  });

  res.status(201).json({
    success: true,
    message: 'Address saved successfully.',
    address,
  });
});

export const updateAddress = asyncHandler(async (req, res) => {
  const address = await Address.findOne({
    _id: req.params.id,
    userId: req.user._id,
  });

  if (!address) {
    throw new ApiError(404, 'Address not found.');
  }

  const fields = [
    'label',
    'fullName',
    'phone',
    'street',
    'city',
    'state',
    'postalCode',
    'country',
    'isDefault',
  ];

  if (req.body.isDefault) {
    await Address.updateMany({ userId: req.user._id }, { isDefault: false });
  }

  for (const field of fields) {
    if (req.body[field] !== undefined) {
      address[field] = req.body[field];
    }
  }

  await address.save();

  res.json({
    success: true,
    message: 'Address updated successfully.',
    address,
  });
});

export const deleteAddress = asyncHandler(async (req, res) => {
  const address = await Address.findOneAndDelete({
    _id: req.params.id,
    userId: req.user._id,
  });

  if (!address) {
    throw new ApiError(404, 'Address not found.');
  }

  if (address.isDefault) {
    const nextAddress = await Address.findOne({ userId: req.user._id }).sort({
      createdAt: -1,
    });
    if (nextAddress) {
      nextAddress.isDefault = true;
      await nextAddress.save();
    }
  }

  res.json({
    success: true,
    message: 'Address removed.',
  });
});
