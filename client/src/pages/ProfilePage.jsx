import { useEffect, useState } from 'react';
import { KeyRound, MapPin, Plus, Trash2, User } from 'lucide-react';
import ConfirmModal from '../components/ConfirmModal';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { authService } from '../services/authService';

export default function ProfilePage() {
  useDocumentTitle('Profile & Settings');
  const { user, setUser } = useAuth();
  const toast = useToast();

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  const [addresses, setAddresses] = useState([]);
  const [loadingAddr, setLoadingAddr] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [addrForm, setAddrForm] = useState({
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
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    setName(user?.name || '');
    setPhone(user?.phone || '');
  }, [user]);

  useEffect(() => {
    authService
      .getAddresses()
      .then((res) => setAddresses(res.addresses || []))
      .catch((err) => toast.error(err.message))
      .finally(() => setLoadingAddr(false));
  }, [toast]);

  async function handleProfileSubmit(e) {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await authService.updateProfile({ name, phone });
      setUser(res.user);
      toast.success('Profile updated.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSavingProfile(false);
    }
  }

  async function handlePasswordSubmit(e) {
    e.preventDefault();
    if (newPassword.length < 6) {
      toast.error('New password must be at least 6 characters.');
      return;
    }
    setSavingPassword(true);
    try {
      await authService.changePassword({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      toast.success('Password changed successfully.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSavingPassword(false);
    }
  }

  async function handleAddAddress(e) {
    e.preventDefault();
    try {
      const res = await authService.createAddress(addrForm);
      const updated = await authService.getAddresses();
      setAddresses(updated.addresses || [res.address]);
      setShowForm(false);
      setAddrForm({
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
      toast.success('Address added.');
    } catch (err) {
      toast.error(err.message);
    }
  }

  async function handleSetDefault(id) {
    try {
      await authService.updateAddress(id, { isDefault: true });
      const updated = await authService.getAddresses();
      setAddresses(updated.addresses || []);
      toast.success('Default address updated.');
    } catch (err) {
      toast.error(err.message);
    }
  }

  async function confirmDeleteAddress() {
    if (!deleteTarget) return;
    try {
      await authService.deleteAddress(deleteTarget._id);
      const updated = await authService.getAddresses();
      setAddresses(updated.addresses || []);
      toast.info('Address deleted.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleteTarget(null);
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Account Settings</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Manage your profile, password, and saved delivery addresses
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Profile Form */}
        <form
          onSubmit={handleProfileSubmit}
          className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4"
        >
          <div className="flex items-center gap-2">
            <User className="h-5 w-5 text-indigo-600" />
            <h2 className="text-lg font-bold text-slate-900">Profile Details</h2>
          </div>

          <div>
            <label className="text-xs font-semibold uppercase text-slate-500">
              Email (Read-only)
            </label>
            <input
              type="email"
              disabled
              value={user?.email || ''}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-500"
            />
          </div>

          <div>
            <label className="text-xs font-semibold uppercase text-slate-500">
              Full Name
            </label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-hidden"
            />
          </div>

          <div>
            <label className="text-xs font-semibold uppercase text-slate-500">
              Phone Number
            </label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98765 00000"
              className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-hidden"
            />
          </div>

          <button
            type="submit"
            disabled={savingProfile}
            className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {savingProfile ? 'Saving...' : 'Save Profile'}
          </button>
        </form>

        {/* Change Password */}
        <form
          onSubmit={handlePasswordSubmit}
          className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4"
        >
          <div className="flex items-center gap-2">
            <KeyRound className="h-5 w-5 text-indigo-600" />
            <h2 className="text-lg font-bold text-slate-900">Change Password</h2>
          </div>

          <div>
            <label className="text-xs font-semibold uppercase text-slate-500">
              Current Password
            </label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-hidden"
            />
          </div>

          <div>
            <label className="text-xs font-semibold uppercase text-slate-500">
              New Password (min 6 chars)
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-hidden"
            />
          </div>

          <button
            type="submit"
            disabled={savingPassword}
            className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-600 disabled:opacity-50"
          >
            {savingPassword ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </div>

      {/* Saved Addresses */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-indigo-600" />
            <h2 className="text-lg font-bold text-slate-900">Saved Addresses</h2>
          </div>
          <button
            type="button"
            onClick={() => setShowForm((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 px-3.5 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
          >
            <Plus className="h-4 w-4" />
            {showForm ? 'Cancel' : 'Add Address'}
          </button>
        </div>

        {showForm && (
          <form
            onSubmit={handleAddAddress}
            className="mb-6 rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3"
          >
            <div className="grid gap-3 sm:grid-cols-3">
              <select
                value={addrForm.label}
                onChange={(e) => setAddrForm((p) => ({ ...p, label: e.target.value }))}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
              >
                <option value="Home">Home</option>
                <option value="Work">Work</option>
                <option value="Other">Other</option>
              </select>
              <input
                required
                placeholder="Full Name"
                value={addrForm.fullName}
                onChange={(e) => setAddrForm((p) => ({ ...p, fullName: e.target.value }))}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
              />
              <input
                required
                placeholder="Phone"
                value={addrForm.phone}
                onChange={(e) => setAddrForm((p) => ({ ...p, phone: e.target.value }))}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
              />
            </div>
            <input
              required
              placeholder="Street address"
              value={addrForm.street}
              onChange={(e) => setAddrForm((p) => ({ ...p, street: e.target.value }))}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
            />
            <div className="grid gap-3 sm:grid-cols-4">
              <input
                required
                placeholder="City"
                value={addrForm.city}
                onChange={(e) => setAddrForm((p) => ({ ...p, city: e.target.value }))}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
              />
              <input
                required
                placeholder="State"
                value={addrForm.state}
                onChange={(e) => setAddrForm((p) => ({ ...p, state: e.target.value }))}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
              />
              <input
                required
                placeholder="Postal Code"
                value={addrForm.postalCode}
                onChange={(e) => setAddrForm((p) => ({ ...p, postalCode: e.target.value }))}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
              />
              <input
                required
                placeholder="Country"
                value={addrForm.country}
                onChange={(e) => setAddrForm((p) => ({ ...p, country: e.target.value }))}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
              />
            </div>
            <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
              <input
                type="checkbox"
                checked={addrForm.isDefault}
                onChange={(e) =>
                  setAddrForm((p) => ({ ...p, isDefault: e.target.checked }))
                }
              />
              Set as default delivery address
            </label>
            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              Save Address
            </button>
          </form>
        )}

        {loadingAddr ? (
          <LoadingSpinner label="Loading saved addresses..." />
        ) : addresses.length === 0 ? (
          <p className="text-sm text-slate-500">No saved addresses yet.</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {addresses.map((addr) => (
              <div
                key={addr._id}
                className="rounded-xl border border-slate-200 p-4 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                      {addr.label}
                    </span>
                    {addr.isDefault && (
                      <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                        Default
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-sm font-semibold text-slate-900">
                    {addr.fullName}
                  </p>
                  <p className="text-xs text-slate-600 mt-0.5">
                    {addr.street}, {addr.city}, {addr.state} {addr.postalCode},{' '}
                    {addr.country}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">Phone: {addr.phone}</p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                  {!addr.isDefault ? (
                    <button
                      type="button"
                      onClick={() => handleSetDefault(addr._id)}
                      className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                    >
                      Make Default
                    </button>
                  ) : (
                    <span />
                  )}
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(addr)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete saved address?"
        message={`Remove "${deleteTarget?.label} — ${deleteTarget?.street}" from your address book?`}
        confirmLabel="Delete Address"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDeleteAddress}
      />
    </div>
  );
}
