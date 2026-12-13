import { NavLink, Link } from 'react-router-dom';
import {
  ArrowLeft,
  ClipboardList,
  FolderKanban,
  LayoutDashboard,
  Package,
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/categories', label: 'Categories', icon: FolderKanban },
  { to: '/admin/orders', label: 'Orders', icon: ClipboardList },
];

export default function AdminLayout({ title, subtitle, actions, children }) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
        <aside className="rounded-2xl border border-slate-200 bg-white p-4 h-fit">
          <div className="mb-4 border-b border-slate-100 pb-3">
            <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">
              Admin Workspace
            </p>
            <p className="text-sm font-semibold text-slate-900 mt-0.5">
              Store Management
            </p>
          </div>

          <nav className="flex flex-row lg:flex-col gap-1 overflow-x-auto">
            {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium whitespace-nowrap transition ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                {label}
              </NavLink>
            ))}
          </nav>

          <div className="mt-4 border-t border-slate-100 pt-3 hidden lg:block">
            <Link
              to="/products"
              className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-slate-500 hover:bg-slate-50 hover:text-slate-800"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Storefront
            </Link>
          </div>
        </aside>

        <section className="min-w-0">
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
              {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
            </div>
            {actions && <div className="flex items-center gap-3">{actions}</div>}
          </div>
          {children}
        </section>
      </div>
    </div>
  );
}
