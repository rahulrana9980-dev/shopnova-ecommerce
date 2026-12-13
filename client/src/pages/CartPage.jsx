import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Minus, Plus, ShoppingCart, Trash2 } from 'lucide-react';
import ConfirmModal from '../components/ConfirmModal';
import EmptyState from '../components/EmptyState';
import LoadingSpinner from '../components/LoadingSpinner';
import ProductImage from '../components/ProductImage';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export default function CartPage() {
  useDocumentTitle('Shopping Cart');
  const { isAuthenticated } = useAuth();
  const { cart, loading, updateQuantity, removeItem, clearCart } = useCart();
  const toast = useToast();
  const navigate = useNavigate();

  const [busyId, setBusyId] = useState(null);
  const [confirmClear, setConfirmClear] = useState(false);

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
        <EmptyState
          icon={ShoppingCart}
          title="Log in to view your persistent cart"
          description="Your shopping cart is stored in MongoDB so your items stay synced across sessions."
          action={
            <Link
              to="/login"
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Log in to Continue
            </Link>
          }
        />
      </div>
    );
  }

  if (loading) return <LoadingSpinner fullScreen label="Loading your cart..." />;

  const items = cart.items || [];
  const subtotal = Number(cart.subtotal || 0);
  const shipping = subtotal === 0 ? 0 : subtotal >= 100 ? 0 : 9.99;
  const tax = Number((subtotal * 0.08).toFixed(2));
  const total = Number((subtotal + shipping + tax).toFixed(2));

  async function handleQtyChange(itemId, newQty) {
    setBusyId(itemId);
    try {
      await updateQuantity(itemId, newQty);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId(null);
    }
  }

  async function handleRemove(itemId) {
    setBusyId(itemId);
    try {
      await removeItem(itemId);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Shopping Cart</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {cart.itemCount} item(s) in your cart
          </p>
        </div>

        {items.length > 0 && (
          <button
            type="button"
            onClick={() => setConfirmClear(true)}
            className="text-xs font-semibold text-rose-600 hover:text-rose-700"
          >
            Clear Cart
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={ShoppingCart}
          title="Your cart is empty"
          description="Discover featured electronics, apparel, and home goods in our catalogue."
          action={
            <Link
              to="/products"
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Browse Products
            </Link>
          }
        />
      ) : (
        <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
          <div className="space-y-4">
            {items.map((item) => {
              const prod = item.productId;
              const isBusy = busyId === item._id;
              return (
                <div
                  key={item._id}
                  className="flex flex-col sm:flex-row items-start sm:items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4"
                >
                  <Link
                    to={`/products/${prod._id}`}
                    className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-slate-100"
                  >
                    <ProductImage
                      src={prod.images?.[0]}
                      alt={prod.name}
                      className="h-full w-full object-cover"
                    />
                  </Link>

                  <div className="flex-1 min-w-0">
                    <Link
                      to={`/products/${prod._id}`}
                      className="text-base font-semibold text-slate-900 hover:text-indigo-600"
                    >
                      {prod.name}
                    </Link>
                    {(item.variant?.size || item.variant?.color) && (
                      <p className="mt-1 text-xs text-slate-500">
                        {item.variant?.size ? `Size: ${item.variant.size}` : ''}
                        {item.variant?.size && item.variant?.color ? ' • ' : ''}
                        {item.variant?.color ? `Color: ${item.variant.color}` : ''}
                      </p>
                    )}
                    <p className="mt-1 text-sm font-bold text-slate-900">
                      ${Number(prod.price).toFixed(2)} each
                    </p>
                    {prod.stock < item.quantity && (
                      <p className="mt-1 text-xs font-semibold text-rose-600">
                        Only {prod.stock} left in stock
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-4 self-end sm:self-center">
                    <div className="inline-flex items-center rounded-xl border border-slate-200">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleQtyChange(item._id, item.quantity - 1)}
                        className="p-2 text-slate-600 hover:text-slate-900 disabled:opacity-40"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-8 text-center text-sm font-semibold">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        disabled={isBusy || item.quantity >= prod.stock}
                        onClick={() => handleQtyChange(item._id, item.quantity + 1)}
                        className="p-2 text-slate-600 hover:text-slate-900 disabled:opacity-40"
                        aria-label="Increase quantity"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <p className="w-20 text-right text-sm font-bold text-slate-900">
                      ${(Number(prod.price) * item.quantity).toFixed(2)}
                    </p>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleRemove(item._id)}
                      className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      aria-label="Remove item"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <aside className="rounded-2xl border border-slate-200 bg-white p-6 h-fit">
            <h2 className="text-lg font-bold text-slate-900">Order Summary</h2>
            <div className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-medium text-slate-900">${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Shipping</span>
                <span className="font-medium text-slate-900">
                  {shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Estimated Tax (8%)</span>
                <span className="font-medium text-slate-900">${tax.toFixed(2)}</span>
              </div>
              <div className="border-t border-slate-100 pt-3 flex justify-between text-base font-bold text-slate-900">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>

            {subtotal < 100 && (
              <p className="mt-3 rounded-lg bg-indigo-50 px-3 py-2 text-xs text-indigo-700">
                Add ${(100 - subtotal).toFixed(2)} more to unlock free shipping!
              </p>
            )}

            <button
              type="button"
              onClick={() => navigate('/checkout')}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Proceed to Checkout
              <ArrowRight className="h-4 w-4" />
            </button>
          </aside>
        </div>
      )}

      <ConfirmModal
        isOpen={confirmClear}
        title="Clear shopping cart?"
        message="This will remove all items currently in your cart. You can always add them back from the catalogue."
        confirmLabel="Clear Cart"
        onCancel={() => setConfirmClear(false)}
        onConfirm={async () => {
          await clearCart();
          setConfirmClear(false);
          toast.info('Cart cleared.');
        }}
      />
    </div>
  );
}
