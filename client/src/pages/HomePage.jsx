import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CreditCard,
  PackageCheck,
  ShieldCheck,
  Sparkles,
  Truck,
} from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';
import ProductCard from '../components/ProductCard';
import ProductImage from '../components/ProductImage';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { productService } from '../services/productService';

export default function HomePage() {
  useDocumentTitle('Home');
  const [featured, setFeatured] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadHome() {
      try {
        const [prodRes, catRes] = await Promise.all([
          productService.getProducts({ featured: true, limit: 8 }),
          productService.getCategories(),
        ]);
        if (!active) return;
        setFeatured(prodRes.products || []);
        setCategories(catRes.categories || []);
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadHome();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-slate-950 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(79,70,229,0.35),_transparent_55%)]" />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/30 bg-indigo-500/15 px-3 py-1 text-xs font-semibold text-indigo-300">
                <Sparkles className="h-3.5 w-3.5" />
                Curated Everyday Essentials
              </span>
              <h1 className="mt-4 text-4xl font-extrabold tracking-tight sm:text-5xl">
                Designed for daily life. Built for seamless shopping.
              </h1>
              <p className="mt-4 max-w-xl text-base text-slate-300 sm:text-lg">
                Explore electronics, merino apparel, footwear, and minimalist home
                goods with real-time stock checks, saved wishlists, and end-to-end
                order tracking.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  to="/products"
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:bg-indigo-500"
                >
                  Shop Catalogue
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/70 px-6 py-3 text-sm font-semibold text-slate-200 transition hover:bg-slate-800"
                >
                  Demo Login
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
                <img
                  src="/images/prod-headphones.svg"
                  alt="AeroSound ANC Headphones"
                  className="aspect-square w-full rounded-xl object-cover"
                />
                <p className="mt-3 text-sm font-semibold text-white">
                  AeroSound ANC
                </p>
                <p className="text-xs text-slate-400">From $149.99</p>
              </div>
              <div className="mt-6 rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
                <img
                  src="/images/prod-watch.svg"
                  alt="PulseFit Pro Smartwatch"
                  className="aspect-square w-full rounded-xl object-cover"
                />
                <p className="mt-3 text-sm font-semibold text-white">
                  PulseFit Pro Watch
                </p>
                <p className="text-xs text-slate-400">From $199.00</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Value Props */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:grid-cols-3 sm:px-6 lg:px-8">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Truck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Free Shipping Over $100
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Automatic calculation at checkout with transparent tax breakdown.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <PackageCheck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Live Inventory Validation
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Stock is verified atomically before order confirmation and restored on cancel.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <CreditCard className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Safe Mock Payment Sandbox
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Simulate Card, UPI, or COD checkout without entering real card details.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Shop by Category</h2>
            <p className="text-sm text-slate-500 mt-1">
              Browse curated collections across our store
            </p>
          </div>
          <Link
            to="/products"
            className="text-sm font-semibold text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1"
          >
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading categories..." />
        ) : error ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
            {error}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {categories.map((cat) => (
              <Link
                key={cat._id}
                to={`/products?category=${cat.slug}`}
                className="group rounded-2xl border border-slate-200 bg-white p-4 text-center transition hover:border-indigo-300 hover:shadow-sm"
              >
                <div className="mx-auto aspect-square w-24 overflow-hidden rounded-xl bg-slate-50">
                  <ProductImage
                    src={cat.image}
                    alt={cat.name}
                    className="h-full w-full object-cover transition group-hover:scale-105"
                  />
                </div>
                <h3 className="mt-3 text-sm font-semibold text-slate-900 group-hover:text-indigo-600">
                  {cat.name}
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  {cat.productCount || 0} item(s)
                </p>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Featured Products */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Featured Products</h2>
            <p className="text-sm text-slate-500 mt-1">
              Top picks with verified customer reviews
            </p>
          </div>
          <Link
            to="/products"
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Explore Catalogue
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading featured products..." />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}

        <div className="mt-12 rounded-2xl bg-indigo-50 border border-indigo-100 p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <ShieldCheck className="h-6 w-6 text-indigo-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Evaluating the Capstone Demo?
              </h3>
              <p className="text-sm text-slate-600 mt-0.5">
                Use the one-click Customer or Admin demo credentials on the Login page to test
                cart persistence, mock checkout, order tracking, and inventory management.
              </p>
            </div>
          </div>
          <Link
            to="/login"
            className="shrink-0 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Go to Login
          </Link>
        </div>
      </section>
    </div>
  );
}
