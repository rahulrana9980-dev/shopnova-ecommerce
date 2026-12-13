import Category from '../models/Category.js';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getAdminStats = asyncHandler(async (req, res) => {
  const [
    totalProducts,
    totalCategories,
    totalCustomers,
    totalOrders,
    revenueAgg,
    statusAgg,
    lowStockProducts,
    recentOrders,
  ] = await Promise.all([
    Product.countDocuments(),
    Category.countDocuments(),
    User.countDocuments({ role: 'customer' }),
    Order.countDocuments(),
    Order.aggregate([
      { $match: { orderStatus: { $ne: 'Cancelled' } } },
      { $group: { _id: null, revenue: { $sum: '$totals.total' } } },
    ]),
    Order.aggregate([
      { $group: { _id: '$orderStatus', count: { $sum: 1 } } },
    ]),
    Product.find({ stock: { $lte: 5 }, status: 'active' })
      .populate('categoryId', 'name')
      .sort({ stock: 1 })
      .limit(8),
    Order.find()
      .populate('userId', 'name email')
      .sort({ createdAt: -1 })
      .limit(6),
  ]);

  const totalRevenue = Number((revenueAgg[0]?.revenue || 0).toFixed(2));
  const ordersByStatus = {
    Placed: 0,
    Confirmed: 0,
    Shipped: 0,
    Delivered: 0,
    Cancelled: 0,
  };
  for (const row of statusAgg) {
    ordersByStatus[row._id] = row.count;
  }

  res.json({
    success: true,
    stats: {
      totalRevenue,
      totalOrders,
      totalCustomers,
      totalProducts,
      totalCategories,
      ordersByStatus,
      lowStockProducts,
      recentOrders,
    },
  });
});

export const getAllOrders = asyncHandler(async (req, res) => {
  const { status, search, page = 1, limit = 15 } = req.query;
  const filter = {};

  if (status && status !== 'all') {
    filter.orderStatus = status;
  }

  if (search && String(search).trim()) {
    const escaped = String(search)
      .trim()
      .replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'i');
    filter.$or = [
      { orderNumber: regex },
      { 'addressSnapshot.fullName': regex },
      { paymentReference: regex },
    ];
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 15));
  const skip = (pageNum - 1) * limitNum;

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .populate('userId', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum),
    Order.countDocuments(filter),
  ]);

  res.json({
    success: true,
    orders,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      pages: Math.ceil(total / limitNum),
    },
  });
});

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { orderStatus, paymentStatus, note } = req.body;
  const order = await Order.findById(req.params.id);

  if (!order) {
    throw new ApiError(404, 'Order not found.');
  }

  const allowedStatuses = ['Placed', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];
  if (orderStatus && !allowedStatuses.includes(orderStatus)) {
    throw new ApiError(400, 'Invalid order status value.');
  }

  const allowedPaymentStatuses = ['Pending', 'Paid', 'Failed', 'Refunded'];
  if (paymentStatus && !allowedPaymentStatuses.includes(paymentStatus)) {
    throw new ApiError(400, 'Invalid payment status value.');
  }

  const previousStatus = order.orderStatus;

  if (orderStatus && orderStatus !== previousStatus) {
    if (previousStatus === 'Cancelled') {
      throw new ApiError(400, 'Cancelled orders cannot be reopened.');
    }

    // Restore stock if admin transitions a non-cancelled order to Cancelled
    if (orderStatus === 'Cancelled') {
      await Promise.all(
        order.itemsSnapshot.map((item) =>
          Product.findByIdAndUpdate(item.productId, {
            $inc: { stock: item.quantity },
          })
        )
      );
      if (order.paymentStatus === 'Paid' && !paymentStatus) {
        order.paymentStatus = 'Refunded';
      }
    }

    order.orderStatus = orderStatus;
    order.statusHistory.push({
      status: orderStatus,
      note: note ? String(note).trim() : `Status updated to ${orderStatus} by Admin`,
      updatedAt: new Date(),
    });
  }

  if (paymentStatus) {
    order.paymentStatus = paymentStatus;
  }

  await order.save();
  const populated = await order.populate('userId', 'name email');

  res.json({
    success: true,
    message: 'Order status updated.',
    order: populated,
  });
});
