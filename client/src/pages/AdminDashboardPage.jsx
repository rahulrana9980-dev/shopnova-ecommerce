import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  DollarSign,
  Package,
  ShoppingBag,
  Users,
} from 'lucide-react';
import AdminLayout from '../components/AdminLayout';
import LoadingSpinner from '../components/LoadingSpinner';
import StatusBadge from '../components/StatusBadge';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { adminService } from '../services/adminService';

export default function AdminDashboardPage() {
  useDocumentTitle('Admin Dashboard');
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    adminService
      .getStats()
      .then((res) => setStats(res.stats))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <AdminLayout
      title="Sales & Operations Overview"
      subtitle="Monitor store revenue, order fulfilment pipeline, and low-stock alerts"
    >
      {loading ? (
        <LoadingSpinner label="Loading store metrics..." />
      ) : error ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error}
        </div>
      ) : (
        <div className="space-y-6">
          {/* KPI Cards */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase text-slate-500">
                  Total Revenue
                </span>
                <DollarSign className="h-5 w-5 text-emerald-600" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-slate-900">
                ${stats.totalRevenue.toFixed(2)}
              </p>
              <p className="mt-1 text-xs text-slate-400">Excludes cancelled orders</p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase text-slate-500">
                  Total Orders
                </span>
                <ShoppingBag className="h-5 w-5 text-indigo-600" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-slate-900">
                {stats.totalOrders}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                {stats.ordersByStatus?.Placed || 0} awaiting confirmation
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase text-slate-500">
                  Products
                </span>
                <Package className="h-5 w-5 text-amber-600" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-slate-900">
                {stats.totalProducts}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Across {stats.totalCategories} categories
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase text-slate-500">
                  Registered Customers
                </span>
                <Users className="h-5 w-5 text-blue-600" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-slate-900">
                {stats.totalCustomers}
              </p>
              <p className="mt-1 text-xs text-slate-400">Active customer accounts</p>
            </div>
          </div>

          {/* Order Status Breakdown */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="text-base font-bold text-slate-900 mb-4">
              Orders by Fulfilment Status
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {Object.entries(stats.ordersByStatus || {}).map(([status, count]) => (
                <div
                  key={status}
                  className="rounded-xl border border-slate-100 bg-slate-50 p-3 text-center"
                >
                  <StatusBadge status={status} />
                  <p className="mt-2 text-xl font-bold text-slate-900">{count}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-6 xl:grid-cols-2">
            {/* Low Stock Alerts */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-amber-500" />
                  <h2 className="text-base font-bold text-slate-900">
                    Low Stock Alerts (≤ 5)
                  </h2>
                </div>
                <Link
                  to="/admin/products"
                  className="text-xs font-semibold text-indigo-600 hover:underline"
                >
                  Manage Inventory
                </Link>
              </div>

              {stats.lowStockProducts.length === 0 ? (
                <p className="text-sm text-slate-500">
                  All active products have healthy stock levels.
                </p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {stats.lowStockProducts.map((prod) => (
                    <div
                      key={prod._id}
                      className="flex items-center justify-between py-2.5 text-sm"
                    >
                      <div>
                        <p className="font-semibold text-slate-900">{prod.name}</p>
                        <p className="text-xs text-slate-500">
                          {prod.categoryId?.name || 'General'}
                        </p>
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          prod.stock === 0
                            ? 'bg-rose-100 text-rose-700'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {prod.stock} left
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Recent Orders */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-bold text-slate-900">Recent Orders</h2>
                <Link
                  to="/admin/orders"
                  className="text-xs font-semibold text-indigo-600 hover:underline"
                >
                  View All Orders
                </Link>
              </div>

              {stats.recentOrders.length === 0 ? (
                <p className="text-sm text-slate-500">No orders placed yet.</p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {stats.recentOrders.map((order) => (
                    <div
                      key={order._id}
                      className="flex items-center justify-between gap-3 py-2.5 text-sm"
                    >
                      <div className="min-w-0">
                        <p className="font-mono text-xs font-bold text-slate-900">
                          {order.orderNumber}
                        </p>
                        <p className="truncate text-xs text-slate-500">
                          {order.userId?.name || order.addressSnapshot?.fullName} • $
                          {order.totals.total.toFixed(2)}
                        </p>
                      </div>
                      <StatusBadge status={order.orderStatus} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
