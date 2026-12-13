import crypto from 'node:crypto';
import Address from '../models/Address.js';
import Cart from '../models/Cart.js';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

function generateOrderNumber() {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randomPart = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `ORD-${datePart}-${randomPart}`;
}

export const createOrder = asyncHandler(async (req, res) => {
  const {
    addressId,
    paymentMethod = 'MockCard',
    simulatePaymentOutcome = 'success',
  } = req.body;

  if (!addressId) {
    throw new ApiError(400, 'Please select a delivery address.');
  }

  const allowedMethods = ['MockCard', 'MockUPI', 'CashOnDelivery'];
  if (!allowedMethods.includes(paymentMethod)) {
    throw new ApiError(400, 'Invalid payment method selected.');
  }

  const address = await Address.findOne({ _id: addressId, userId: req.user._id });
  if (!address) {
    throw new ApiError(404, 'Selected delivery address was not found.');
  }

  const cart = await Cart.findOne({ userId: req.user._id }).populate('items.productId');
  const cartItems = (cart?.items || []).filter((item) => item.productId);

  if (cartItems.length === 0) {
    throw new ApiError(400, 'Your shopping cart is empty.');
  }

  // Validate product availability and stock before charging or creating order
  for (const item of cartItems) {
    const prod = item.productId;
    if (prod.status !== 'active') {
      throw new ApiError(400, `${prod.name} is no longer available for purchase.`);
    }
    if (prod.stock < item.quantity) {
      throw new ApiError(
        400,
        `Insufficient stock for ${prod.name}. Available: ${prod.stock}, Requested: ${item.quantity}.`
      );
    }
  }

  // Mock payment simulation (never collects or stores real card data)
  if (paymentMethod !== 'CashOnDelivery' && simulatePaymentOutcome === 'fail') {
    return res.status(402).json({
      success: false,
      message:
        'Mock payment declined (simulated failure). Your cart has been preserved so you can retry.',
      mockPaymentResult: {
        status: 'Failed',
        method: paymentMethod,
        reference: `MOCK-FAIL-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
      },
    });
  }

  // Atomically decrement product stock with rollback guard
  const decremented = [];
  try {
    for (const item of cartItems) {
      const updatedProd = await Product.findOneAndUpdate(
        { _id: item.productId._id, stock: { $gte: item.quantity }, status: 'active' },
        { $inc: { stock: -item.quantity } },
        { new: true }
      );
      if (!updatedProd) {
        throw new ApiError(
          400,
          `Stock changed during checkout for ${item.productId.name}. Please review your cart.`
        );
      }
      decremented.push({ productId: item.productId._id, quantity: item.quantity });
    }
  } catch (err) {
    // Roll back any already-decremented items
    await Promise.all(
      decremented.map((entry) =>
        Product.findByIdAndUpdate(entry.productId, {
          $inc: { stock: entry.quantity },
        })
      )
    );
    throw err;
  }

  const itemsSnapshot = cartItems.map((item) => {
    const price = Number(item.productId.price);
    const lineTotal = Number((price * item.quantity).toFixed(2));
    return {
      productId: item.productId._id,
      name: item.productId.name,
      image: item.productId.images?.[0] || '',
      price,
      quantity: item.quantity,
      variant: {
        size: item.variant?.size || '',
        color: item.variant?.color || '',
      },
      lineTotal,
    };
  });

  const subtotal = Number(
    itemsSnapshot.reduce((sum, item) => sum + item.lineTotal, 0).toFixed(2)
  );
  const shipping = subtotal >= 100 ? 0 : 9.99;
  const tax = Number((subtotal * 0.08).toFixed(2));
  const total = Number((subtotal + shipping + tax).toFixed(2));

  const isPaid = paymentMethod !== 'CashOnDelivery' && simulatePaymentOutcome === 'success';
  const paymentStatus = isPaid ? 'Paid' : 'Pending';
  const paymentReference = `MOCK-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

  const order = await Order.create({
    userId: req.user._id,
    orderNumber: generateOrderNumber(),
    addressSnapshot: {
      label: address.label,
      fullName: address.fullName,
      phone: address.phone,
      street: address.street,
      city: address.city,
      state: address.state,
      postalCode: address.postalCode,
      country: address.country,
    },
    itemsSnapshot,
    totals: { subtotal, shipping, tax, total },
    paymentMethod,
    paymentStatus,
    paymentReference,
    orderStatus: 'Placed',
    statusHistory: [
      {
        status: 'Placed',
        note: `Order placed via ${paymentMethod} (${paymentStatus})`,
        updatedAt: new Date(),
      },
    ],
  });

  // Clear persisted cart after order succeeds
  cart.items = [];
  await cart.save();

  res.status(201).json({
    success: true,
    message: 'Order placed successfully.',
    order,
  });
});

export const getMyOrders = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(30, Math.max(1, parseInt(req.query.limit, 10) || 10));
  const skip = (page - 1) * limit;

  const [orders, total] = await Promise.all([
    Order.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Order.countDocuments({ userId: req.user._id }),
  ]);

  res.json({
    success: true,
    orders,
    pagination: {
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
    },
  });
});

export const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('userId', 'name email');
  if (!order) {
    throw new ApiError(404, 'Order not found.');
  }

  const isOwner = String(order.userId?._id || order.userId) === String(req.user._id);
  if (!isOwner && req.user.role !== 'admin') {
    throw new ApiError(403, 'You are not authorized to view this order.');
  }

  res.json({
    success: true,
    order,
  });
});

export const cancelMyOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    throw new ApiError(404, 'Order not found.');
  }

  const isOwner = String(order.userId) === String(req.user._id);
  if (!isOwner && req.user.role !== 'admin') {
    throw new ApiError(403, 'You are not authorized to cancel this order.');
  }

  if (!['Placed', 'Confirmed'].includes(order.orderStatus)) {
    throw new ApiError(
      400,
      `Order cannot be cancelled once its status is '${order.orderStatus}'.`
    );
  }

  await Promise.all(
    order.itemsSnapshot.map((item) =>
      Product.findByIdAndUpdate(item.productId, {
        $inc: { stock: item.quantity },
      })
    )
  );

  order.orderStatus = 'Cancelled';
  if (order.paymentStatus === 'Paid') {
    order.paymentStatus = 'Refunded';
  }
  order.statusHistory.push({
    status: 'Cancelled',
    note: req.body?.reason
      ? `Cancelled: ${String(req.body.reason).trim()}`
      : 'Cancelled by customer',
    updatedAt: new Date(),
  });

  await order.save();

  res.json({
    success: true,
    message: 'Order cancelled and stock restored.',
    order,
  });
});
