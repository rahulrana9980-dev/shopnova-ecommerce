import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Search } from 'lucide-react';
import AdminLayout from '../components/AdminLayout';
import ConfirmModal from '../components/ConfirmModal';
import LoadingSpinner from '../components/LoadingSpinner';
import Pagination from '../components/Pagination';
import StatusBadge from '../components/StatusBadge';
import { useToast } from '../context/ToastContext';
import { useDebounce } from '../hooks/useDebounce';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { adminService } from '../services/adminService';

const ORDER_STATUSES = ['Placed', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];

export default function AdminOrdersPage() {
  useDocumentTitle('Admin — Orders');
  const toast = useToast();

  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 300);
  const [loading, setLoading] = useState(true);

  const [pendingCancel, setPendingCancel] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  async function loadOrders() {
    setLoading(true);
    try {
      const res = await adminService.getAllOrders({
        status: statusFilter,
        search: debouncedSearch || undefined,
        page,
        limit: 12,
      });
      setOrders(res.orders || []);
      setPagination(res.pagination || { page: 1, pages: 1, total: 0 });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOrders();
  }, [statusFilter, debouncedSearch, page]);

  async function applyStatusUpdate(orderId, newStatus) {
    setUpdatingId(orderId);
    try {
      const res = await adminService.updateOrderStatus(orderId, {
        orderStatus: newStatus,
      });
      setOrders((prev) =>
        prev.map((o) => (o._id === orderId ? res.order : o))
      );
      toast.success(`Order updated to ${newStatus}.`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUpdatingId(null);
    }
  }

  function handleStatusSelect(order, newStatus) {
    if (newStatus === order.orderStatus) return;
    if (newStatus === 'Cancelled') {
      setPendingCancel(order);
      return;
    }
    applyStatusUpdate(order._id, newStatus);
  }

  return (
    <AdminLayout
      title="Order Management"
      subtitle={`Track customer orders and update fulfilment status (${pagination.total} total)`}
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search order # or customer name..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700"
        >
          <option value="all">All Statuses</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading store orders..." />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Order</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Payment</th>
                  <th className="px-4 py-3">Fulfilment</th>
                  <th className="px-4 py-3 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orders.map((order) => (
                  <tr key={order._id} className="hover:bg-slate-50/60">
                    <td className="px-4 py-3">
                      <p className="font-mono text-xs font-bold text-slate-900">
                        {order.orderNumber}
                      </p>
                      <p className="text-xs text-slate-400">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900">
                        {order.userId?.name || order.addressSnapshot?.fullName}
                      </p>
                      <p className="text-xs text-slate-500">
                        {order.userId?.email || ''}
                      </p>
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      ${order.totals.total.toFixed(2)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col gap-1">
                        <StatusBadge status={order.paymentStatus} />
                        <span className="text-[11px] text-slate-400">
                          {order.paymentMethod}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        disabled={
                          order.orderStatus === 'Cancelled' ||
                          updatingId === order._id
                        }
                        value={order.orderStatus}
                        onChange={(e) => handleStatusSelect(order, e.target.value)}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 disabled:bg-slate-100 disabled:text-slate-400"
                      >
                        {ORDER_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        to={`/orders/${order._id}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Pagination
        page={pagination.page}
        pages={pagination.pages}
        onPageChange={setPage}
      />

      <ConfirmModal
        isOpen={Boolean(pendingCancel)}
        title="Cancel customer order?"
        message={`Cancel order ${pendingCancel?.orderNumber}? Stock will be restored and paid mock transactions will be marked Refunded.`}
        confirmLabel="Cancel Order"
        onCancel={() => setPendingCancel(null)}
        onConfirm={async () => {
          const target = pendingCancel;
          setPendingCancel(null);
          if (target) {
            await applyStatusUpdate(target._id, 'Cancelled');
          }
        }}
      />
    </AdminLayout>
  );
}
