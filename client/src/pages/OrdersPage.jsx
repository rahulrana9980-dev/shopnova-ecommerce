import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Package } from 'lucide-react';
import EmptyState from '../components/EmptyState';
import LoadingSpinner from '../components/LoadingSpinner';
import Pagination from '../components/Pagination';
import StatusBadge from '../components/StatusBadge';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { orderService } from '../services/orderService';

export default function OrdersPage() {
  useDocumentTitle('My Orders');
  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    orderService
      .getMyOrders({ page, limit: 8 })
      .then((res) => {
        if (!active) return;
        setOrders(res.orders || []);
        setPagination(res.pagination || { page: 1, pages: 1, total: 0 });
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [page]);

  if (loading) return <LoadingSpinner fullScreen label="Loading order history..." />;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">My Orders</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Track status updates and inspect past purchases ({pagination.total} total)
        </p>
      </div>

      {error ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error}
        </div>
      ) : orders.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No orders placed yet"
          description="Once you complete checkout, your orders and tracking history will appear here."
          action={
            <Link
              to="/products"
              className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white"
            >
              Start Shopping
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order._id}
              className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-slate-300"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <p className="text-xs text-slate-500">Order Reference</p>
                  <p className="font-mono text-sm font-bold text-slate-900">
                    {order.orderNumber}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Placed On</p>
                  <p className="text-sm font-medium text-slate-700">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Total</p>
                  <p className="text-sm font-bold text-slate-900">
                    ${order.totals.total.toFixed(2)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={order.orderStatus} />
                  <StatusBadge status={order.paymentStatus} />
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                <p className="text-sm text-slate-600">
                  {order.itemsSnapshot.length} item(s):{' '}
                  <span className="font-medium text-slate-800">
                    {order.itemsSnapshot.map((i) => `${i.name} ×${i.quantity}`).join(', ')}
                  </span>
                </p>

                <Link
                  to={`/orders/${order._id}`}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
                >
                  View Details & Track
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          ))}

          <Pagination
            page={pagination.page}
            pages={pagination.pages}
            onPageChange={setPage}
          />
        </div>
      )}
    </div>
  );
}
