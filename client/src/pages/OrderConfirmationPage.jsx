import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Package } from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';
import StatusBadge from '../components/StatusBadge';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { orderService } from '../services/orderService';

export default function OrderConfirmationPage() {
  useDocumentTitle('Order Confirmation');
  const { id } = useParams();
  const location = useLocation();
  const [order, setOrder] = useState(location.state?.order || null);
  const [loading, setLoading] = useState(!location.state?.order);
  const [error, setError] = useState('');

  useEffect(() => {
    if (order) return;
    orderService
      .getOrderById(id)
      .then((res) => setOrder(res.order))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id, order]);

  if (loading) return <LoadingSpinner fullScreen label="Loading order confirmation..." />;

  if (error || !order) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <p className="text-rose-600 font-medium">{error || 'Order not found.'}</p>
        <Link to="/orders" className="mt-4 inline-block text-indigo-600 font-semibold">
          View My Orders
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h1 className="mt-4 text-2xl font-bold text-slate-900">
            Thank you! Your order is confirmed.
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Order Reference:{' '}
            <span className="font-mono font-semibold text-slate-900">
              {order.orderNumber}
            </span>
          </p>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
            <StatusBadge status={order.orderStatus} />
            <StatusBadge status={order.paymentStatus} />
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
              {order.paymentMethod} • {order.paymentReference}
            </span>
          </div>
        </div>

        <div className="mt-8 grid gap-6 border-t border-slate-100 pt-6 sm:grid-cols-2">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Delivery Address
            </h3>
            <p className="mt-2 text-sm font-semibold text-slate-900">
              {order.addressSnapshot.fullName}
            </p>
            <p className="text-sm text-slate-600">
              {order.addressSnapshot.street}, {order.addressSnapshot.city},{' '}
              {order.addressSnapshot.state} {order.addressSnapshot.postalCode}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Phone: {order.addressSnapshot.phone}
            </p>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Payment Summary
            </h3>
            <div className="mt-2 space-y-1 text-sm text-slate-600">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>${order.totals.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span>
                  {order.totals.shipping === 0
                    ? 'Free'
                    : `$${order.totals.shipping.toFixed(2)}`}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Tax</span>
                <span>${order.totals.tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-bold text-slate-900 pt-1">
                <span>Total Paid</span>
                <span>${order.totals.total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            to={`/orders/${order._id}`}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            <Package className="h-4 w-4" />
            Track Order Details
          </Link>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Continue Shopping
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
