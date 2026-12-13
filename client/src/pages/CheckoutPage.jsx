import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  CreditCard,
  MapPin,
  Plus,
  ShieldAlert,
  Smartphone,
  Truck,
} from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';
import ProductImage from '../components/ProductImage';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { authService } from '../services/authService';
import { orderService } from '../services/orderService';

export default function CheckoutPage() {
  useDocumentTitle('Checkout');
  const { cart, refreshCartAndWishlist } = useCart();
  const toast = useToast();
  const navigate = useNavigate();

  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [loadingAddresses, setLoadingAddresses] = useState(true);
  const [showNewAddress, setShowNewAddress] = useState(false);

  const [newAddress, setNewAddress] = useState({
    label: 'Home',
    fullName: '',
    phone: '',
    street: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'India',
    isDefault: true,
  });
  const [savingAddress, setSavingAddress] = useState(false);

  const [paymentMethod, setPaymentMethod] = useState('MockCard');
  const [simulateOutcome, setSimulateOutcome] = useState('success');
  const [placingOrder, setPlacingOrder] = useState(false);
  const [paymentFailureMsg, setPaymentFailureMsg] = useState('');

  useEffect(() => {
    async function loadAddresses() {
      try {
        const res = await authService.getAddresses();
        const list = res.addresses || [];
        setAddresses(list);
        if (list.length > 0) {
          const def = list.find((a) => a.isDefault) || list[0];
          setSelectedAddressId(def._id);
        } else {
          setShowNewAddress(true);
        }
      } catch (err) {
        toast.error(err.message);
      } finally {
        setLoadingAddresses(false);
      }
    }
    loadAddresses();
  }, [toast]);

  const items = cart.items || [];
  const subtotal = Number(cart.subtotal || 0);
  const shipping = subtotal >= 100 ? 0 : 9.99;
  const tax = Number((subtotal * 0.08).toFixed(2));
  const total = Number((subtotal + shipping + tax).toFixed(2));

  async function handleSaveAddress(e) {
    e.preventDefault();
    setSavingAddress(true);
    try {
      const res = await authService.createAddress(newAddress);
      const created = res.address;
      setAddresses((prev) => [created, ...prev]);
      setSelectedAddressId(created._id);
      setShowNewAddress(false);
      setNewAddress({
        label: 'Home',
        fullName: '',
        phone: '',
        street: '',
        city: '',
        state: '',
        postalCode: '',
        country: 'India',
        isDefault: false,
      });
      toast.success('Delivery address saved.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSavingAddress(false);
    }
  }

  async function handlePlaceOrder() {
    if (!selectedAddressId) {
      toast.error('Please select or add a delivery address.');
      return;
    }

    setPlacingOrder(true);
    setPaymentFailureMsg('');
    try {
      const res = await orderService.createOrder({
        addressId: selectedAddressId,
        paymentMethod,
        simulatePaymentOutcome:
          paymentMethod === 'CashOnDelivery' ? 'success' : simulateOutcome,
      });
      await refreshCartAndWishlist();
      toast.success('Order placed successfully!');
      navigate(`/order-confirmation/${res.order._id}`, {
        state: { order: res.order },
      });
    } catch (err) {
      if (err.status === 402) {
        setPaymentFailureMsg(err.message);
        toast.error('Mock payment failed. You can switch outcome or retry.');
      } else {
        toast.error(err.message);
      }
    } finally {
      setPlacingOrder(false);
    }
  }

  if (loadingAddresses) {
    return <LoadingSpinner fullScreen label="Preparing checkout..." />;
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h2 className="text-2xl font-bold text-slate-900">Your cart is empty</h2>
        <p className="mt-2 text-sm text-slate-500">
          Add products to your cart before proceeding to checkout.
        </p>
        <Link
          to="/products"
          className="mt-6 inline-block rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white"
        >
          Browse Catalogue
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Checkout</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Confirm delivery address and complete the mock payment simulation.
        </p>
      </div>

      {paymentFailureMsg && (
        <div className="mb-6 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-rose-800">
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5 text-rose-600" />
          <div className="text-sm">
            <p className="font-semibold">Simulated Mock Payment Failed</p>
            <p className="mt-0.5">{paymentFailureMsg}</p>
          </div>
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          {/* Delivery Address */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <MapPin className="h-5 w-5 text-indigo-600" />
                <h2 className="text-lg font-bold text-slate-900">
                  1. Delivery Address
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowNewAddress((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Plus className="h-3.5 w-3.5" />
                {showNewAddress ? 'Cancel' : 'Add New Address'}
              </button>
            </div>

            {addresses.length > 0 && (
              <div className="grid gap-3 sm:grid-cols-2">
                {addresses.map((addr) => {
                  const selected = selectedAddressId === addr._id;
                  return (
                    <label
                      key={addr._id}
                      className={`cursor-pointer rounded-xl border p-4 transition ${
                        selected
                          ? 'border-indigo-600 bg-indigo-50/40 ring-1 ring-indigo-600'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <input
                            type="radio"
                            name="addressId"
                            checked={selected}
                            onChange={() => setSelectedAddressId(addr._id)}
                            className="text-indigo-600"
                          />
                          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                            {addr.label}
                          </span>
                        </div>
                        {addr.isDefault && (
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                            Default
                          </span>
                        )}
                      </div>
                      <p className="mt-2 text-sm font-semibold text-slate-900">
                        {addr.fullName}
                      </p>
                      <p className="text-xs text-slate-600 mt-0.5">
                        {addr.street}, {addr.city}, {addr.state} {addr.postalCode}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">Phone: {addr.phone}</p>
                    </label>
                  );
                })}
              </div>
            )}

            {showNewAddress && (
              <form
                onSubmit={handleSaveAddress}
                className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3"
              >
                <h3 className="text-sm font-semibold text-slate-900">
                  New Delivery Address
                </h3>
                <div className="grid gap-3 sm:grid-cols-3">
                  <select
                    value={newAddress.label}
                    onChange={(e) =>
                      setNewAddress((p) => ({ ...p, label: e.target.value }))
                    }
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                  >
                    <option value="Home">Home</option>
                    <option value="Work">Work</option>
                    <option value="Other">Other</option>
                  </select>
                  <input
                    required
                    placeholder="Full name"
                    value={newAddress.fullName}
                    onChange={(e) =>
                      setNewAddress((p) => ({ ...p, fullName: e.target.value }))
                    }
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                  />
                  <input
                    required
                    placeholder="Phone number"
                    value={newAddress.phone}
                    onChange={(e) =>
                      setNewAddress((p) => ({ ...p, phone: e.target.value }))
                    }
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <input
                  required
                  placeholder="Street address, apartment / suite"
                  value={newAddress.street}
                  onChange={(e) =>
                    setNewAddress((p) => ({ ...p, street: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                />
                <div className="grid gap-3 sm:grid-cols-4">
                  <input
                    required
                    placeholder="City"
                    value={newAddress.city}
                    onChange={(e) =>
                      setNewAddress((p) => ({ ...p, city: e.target.value }))
                    }
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                  />
                  <input
                    required
                    placeholder="State"
                    value={newAddress.state}
                    onChange={(e) =>
                      setNewAddress((p) => ({ ...p, state: e.target.value }))
                    }
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                  />
                  <input
                    required
                    placeholder="Postal code"
                    value={newAddress.postalCode}
                    onChange={(e) =>
                      setNewAddress((p) => ({ ...p, postalCode: e.target.value }))
                    }
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                  />
                  <input
                    required
                    placeholder="Country"
                    value={newAddress.country}
                    onChange={(e) =>
                      setNewAddress((p) => ({ ...p, country: e.target.value }))
                    }
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={savingAddress}
                  className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-600 disabled:opacity-50"
                >
                  {savingAddress ? 'Saving...' : 'Save Address'}
                </button>
              </form>
            )}
          </div>

          {/* Mock Payment Flow */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-center gap-2 mb-2">
              <CreditCard className="h-5 w-5 text-indigo-600" />
              <h2 className="text-lg font-bold text-slate-900">
                2. Payment Simulation (Demo Sandbox)
              </h2>
            </div>
            <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
              <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
              <span>
                This is a simulated mock payment workflow for academic evaluation.
                Do not enter real card or bank details.
              </span>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              {[
                {
                  id: 'MockCard',
                  label: 'Mock Credit/Debit Card',
                  desc: 'Instant simulated card approval',
                  icon: CreditCard,
                },
                {
                  id: 'MockUPI',
                  label: 'Mock UPI / Wallet',
                  desc: 'Instant simulated UPI payment',
                  icon: Smartphone,
                },
                {
                  id: 'CashOnDelivery',
                  label: 'Cash on Delivery',
                  desc: 'Payment status: Pending',
                  icon: Truck,
                },
              ].map(({ id, label, desc, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setPaymentMethod(id)}
                  className={`flex flex-col items-start rounded-xl border p-4 text-left transition ${
                    paymentMethod === id
                      ? 'border-indigo-600 bg-indigo-50/40 ring-1 ring-indigo-600'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <Icon className="h-5 w-5 text-indigo-600" />
                  <span className="mt-2 text-sm font-semibold text-slate-900">
                    {label}
                  </span>
                  <span className="mt-0.5 text-xs text-slate-500">{desc}</span>
                </button>
              ))}
            </div>

            {paymentMethod !== 'CashOnDelivery' && (
              <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Simulate Payment Gateway Outcome
                </p>
                <div className="mt-2.5 flex flex-wrap gap-3">
                  <label className="inline-flex items-center gap-2 cursor-pointer text-sm">
                    <input
                      type="radio"
                      name="simulateOutcome"
                      checked={simulateOutcome === 'success'}
                      onChange={() => setSimulateOutcome('success')}
                    />
                    <span className="font-medium text-emerald-700">
                      Simulate Payment Success (Paid)
                    </span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer text-sm">
                    <input
                      type="radio"
                      name="simulateOutcome"
                      checked={simulateOutcome === 'fail'}
                      onChange={() => setSimulateOutcome('fail')}
                    />
                    <span className="font-medium text-rose-700">
                      Simulate Payment Decline (Test Error Handling)
                    </span>
                  </label>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Summary */}
        <aside className="rounded-2xl border border-slate-200 bg-white p-6 h-fit">
          <h2 className="text-lg font-bold text-slate-900">Order Review</h2>
          <div className="mt-4 divide-y divide-slate-100 max-h-72 overflow-y-auto pr-1">
            {items.map((item) => (
              <div key={item._id} className="flex items-center gap-3 py-3">
                <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                  <ProductImage
                    src={item.productId.images?.[0]}
                    alt={item.productId.name}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-slate-900">
                    {item.productId.name}
                  </p>
                  <p className="text-xs text-slate-500">
                    Qty: {item.quantity}
                    {item.variant?.size ? ` • ${item.variant.size}` : ''}
                    {item.variant?.color ? ` • ${item.variant.color}` : ''}
                  </p>
                </div>
                <p className="text-sm font-semibold text-slate-900">
                  ${(item.productId.price * item.quantity).toFixed(2)}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Shipping</span>
              <span>{shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Tax (8%)</span>
              <span>${tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between border-t border-slate-100 pt-3 text-base font-bold text-slate-900">
              <span>Order Total</span>
              <span>${total.toFixed(2)}</span>
            </div>
          </div>

          <button
            type="button"
            disabled={placingOrder || !selectedAddressId}
            onClick={handlePlaceOrder}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <CheckCircle2 className="h-4 w-4" />
            {placingOrder ? 'Processing Order...' : `Confirm & Pay $${total.toFixed(2)}`}
          </button>
        </aside>
      </div>
    </div>
  );
}
