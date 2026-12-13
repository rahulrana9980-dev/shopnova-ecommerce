import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Circle, XCircle } from 'lucide-react';
import ConfirmModal from '../components/ConfirmModal';
import LoadingSpinner from '../components/LoadingSpinner';
import ProductImage from '../components/ProductImage';
import StatusBadge from '../components/StatusBadge';
import { useToast } from '../context/ToastContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { orderService } from '../services/orderService';

const FULFILLMENT_STEPS = ['Placed', 'Confirmed', 'Shipped', 'Delivered'];

export default function OrderDetailPage() {
  const { id } = useParams();
  const toast = useToast();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  useDocumentTitle(order ? `Order ${order.orderNumber}` : 'Order Details');

  async function loadOrder() {
    setLoading(true);
    try {
      const res = await orderService.getOrderById(id);
      setOrder(res.order);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOrder();
  }, [id]);

  async function handleCancelOrder() {
    setCancelling(true);
    try {
      const res = await orderService.cancelOrder(order._id, 'Cancelled by customer');
      setOrder(res.order);
      setCancelModalOpen(false);
      toast.success('Order cancelled and product stock restored.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setCancelling(false);
    }
  }

  if (loading) return <LoadingSpinner fullScreen label="Loading order details..." />;

  if (error || !order) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <p className="text-rose-600 font-medium">{error || 'Order not found.'}</p>
        <Link to="/orders" className="mt-4 inline-block text-indigo-600 font-semibold">
          Back to Orders
        </Link>
      </div>
    );
  }

  const canCancel = ['Placed', 'Confirmed'].includes(order.orderStatus);
  const activeStepIndex = FULFILLMENT_STEPS.indexOf(order.orderStatus);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to="/orders"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-indigo-600 mb-6"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to My Orders
      </Link>

      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Order Reference
            </p>
            <h1 className="mt-1 font-mono text-xl font-bold text-slate-900">
              {order.orderNumber}
            </h1>
            <p className="mt-1 text-xs text-slate-500">
              Placed on {new Date(order.createdAt).toLocaleString()}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={order.orderStatus} />
            <StatusBadge status={order.paymentStatus} />
            {canCancel && (
              <button
                type="button"
                onClick={() => setCancelModalOpen(true)}
                className="ml-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
              >
                Cancel Order
              </button>
            )}
          </div>
        </div>

        {/* Status Tracker */}
        <div className="py-6 border-b border-slate-100">
          {order.orderStatus === 'Cancelled' ? (
            <div className="flex items-center gap-3 rounded-xl bg-rose-50 border border-rose-200 p-4 text-rose-800">
              <XCircle className="h-5 w-5 shrink-0 text-rose-600" />
              <div className="text-sm">
                <p className="font-semibold">This order was cancelled.</p>
                <p className="text-xs mt-0.5">
                  Inventory has been restored. Payment status: {order.paymentStatus}.
                </p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {FULFILLMENT_STEPS.map((step, idx) => {
                const completed = idx <= activeStepIndex;
                return (
                  <div
                    key={step}
                    className={`flex items-center gap-2.5 rounded-xl border p-3 ${
                      completed
                        ? 'border-indigo-200 bg-indigo-50/50 text-indigo-900'
                        : 'border-slate-200 bg-slate-50 text-slate-400'
                    }`}
                  >
                    {completed ? (
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-indigo-600" />
                    ) : (
                      <Circle className="h-5 w-5 shrink-0" />
                    )}
                    <span className="text-sm font-semibold">{step}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Items */}
        <div className="py-6 border-b border-slate-100">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-4">
            Items Ordered
          </h2>
          <div className="space-y-3">
            {order.itemsSnapshot.map((item, idx) => (
              <div
                key={`${item.productId}-${idx}`}
                className="flex items-center justify-between gap-4 rounded-xl border border-slate-100 p-3"
              >
                <div className="flex items-center gap-3">
                  <div className="h-14 w-14 overflow-hidden rounded-lg bg-slate-100">
                    <ProductImage
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div>
                    <Link
                      to={`/products/${item.productId}`}
                      className="text-sm font-semibold text-slate-900 hover:text-indigo-600"
                    >
                      {item.name}
                    </Link>
                    <p className="text-xs text-slate-500">
                      ${item.price.toFixed(2)} × {item.quantity}
                      {item.variant?.size ? ` • ${item.variant.size}` : ''}
                      {item.variant?.color ? ` • ${item.variant.color}` : ''}
                    </p>
                  </div>
                </div>
                <p className="text-sm font-bold text-slate-900">
                  ${item.lineTotal.toFixed(2)}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Address, Totals & History */}
        <div className="pt-6 grid gap-6 md:grid-cols-3">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Shipping Address
            </h3>
            <p className="mt-2 text-sm font-semibold text-slate-900">
              {order.addressSnapshot.fullName}
            </p>
            <p className="text-sm text-slate-600 mt-0.5">
              {order.addressSnapshot.street}
              <br />
              {order.addressSnapshot.city}, {order.addressSnapshot.state}{' '}
              {order.addressSnapshot.postalCode}
              <br />
              {order.addressSnapshot.country}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Phone: {order.addressSnapshot.phone}
            </p>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Payment & Totals
            </h3>
            <div className="mt-2 space-y-1 text-sm text-slate-600">
              <p>Method: {order.paymentMethod}</p>
              <p className="text-xs font-mono text-slate-500">
                Ref: {order.paymentReference}
              </p>
              <div className="pt-2 space-y-1 border-t border-slate-100">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>${order.totals.subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Shipping</span>
                  <span>${order.totals.shipping.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Tax</span>
                  <span>${order.totals.tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-bold text-slate-900">
                  <span>Total</span>
                  <span>${order.totals.total.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Timeline Log
            </h3>
            <ul className="mt-2 space-y-2 text-xs">
              {(order.statusHistory || []).map((entry, idx) => (
                <li key={idx} className="rounded-lg bg-slate-50 p-2.5">
                  <div className="flex items-center justify-between font-semibold text-slate-800">
                    <span>{entry.status}</span>
                    <span className="text-slate-400">
                      {new Date(entry.updatedAt).toLocaleDateString()}
                    </span>
                  </div>
                  {entry.note && <p className="mt-0.5 text-slate-500">{entry.note}</p>}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <ConfirmModal
        isOpen={cancelModalOpen}
        title="Cancel this order?"
        message={`Are you sure you want to cancel order ${order.orderNumber}? Reserved item quantities will be returned to inventory.`}
        confirmLabel="Yes, Cancel Order"
        loading={cancelling}
        onCancel={() => setCancelModalOpen(false)}
        onConfirm={handleCancelOrder}
      />
    </div>
  );
}
