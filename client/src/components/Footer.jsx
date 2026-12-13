import { Link } from 'react-router-dom';
import { ShoppingBag, ShieldCheck } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5 text-slate-900">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
                <ShoppingBag className="h-4 w-4" />
              </div>
              <span className="text-base font-extrabold tracking-tight">ShopNova</span>
            </div>
            <p className="mt-3 max-w-md text-sm text-slate-500">
              Full-stack Capstone E-Commerce Platform built with React, Tailwind CSS,
              Node.js, Express, and MongoDB.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-lg bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-800 border border-amber-200">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              Demo environment: uses a clearly labelled mock payment flow. Never enter real card data.
            </div>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
              Storefront
            </h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>
                <Link to="/products" className="hover:text-indigo-600">
                  All Products
                </Link>
              </li>
              <li>
                <Link to="/cart" className="hover:text-indigo-600">
                  Shopping Cart
                </Link>
              </li>
              <li>
                <Link to="/wishlist" className="hover:text-indigo-600">
                  Wishlist
                </Link>
              </li>
              <li>
                <Link to="/orders" className="hover:text-indigo-600">
                  Order Tracking
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
              Account
            </h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>
                <Link to="/login" className="hover:text-indigo-600">
                  Login
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-indigo-600">
                  Register
                </Link>
              </li>
              <li>
                <Link to="/profile" className="hover:text-indigo-600">
                  Profile & Addresses
                </Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-indigo-600">
                  Admin Dashboard
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-slate-100 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} ShopNova Capstone Project. All rights reserved.</p>
          <p>Project 3 — E-Commerce Platform</p>
        </div>
      </div>
    </footer>
  );
}
