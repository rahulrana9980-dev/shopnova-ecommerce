# ShopNova — Full-Stack E-Commerce Platform

**Capstone Project 3: E-Commerce Platform** (Full-Stack Web Development Student Project Handbook)

ShopNova is a complete, full-stack e-commerce web application built with **React.js**, **Tailwind CSS**, **Node.js**, **Express.js**, and **MongoDB / Mongoose**. Customers can browse and search products, filter by category/price/stock, manage persistent carts and wishlists, save delivery addresses, complete a clearly labelled **mock payment checkout**, track or cancel orders, and submit product reviews. Store administrators manage categories, product inventory, variants, and order fulfilment from a role-protected Admin Workspace.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite, Tailwind CSS v4, React Router v7, Axios, Lucide Icons |
| **Backend** | Node.js, Express.js, Helmet, CORS, Express Rate Limit |
| **Database** | MongoDB with Mongoose ODM (plus optional local `mongodb-memory-server` fallback for offline/local evaluation) |
| **Authentication & Security** | JWT (`jsonwebtoken`), `bcryptjs` password hashing, role-based middleware (`customer`, `admin`), input validation |

---

## Project Structure

```text
ecommerce-platform/
├── client/                         # React + Vite + Tailwind CSS frontend
│   ├── public/images/              # Bundled SVG product & category illustrations
│   ├── src/
│   │   ├── assets/
│   │   ├── components/             # Navbar, Footer, ProductCard, ConfirmModal, ProtectedRoute, AdminLayout, etc.
│   │   ├── context/                # AuthContext, CartContext, ToastContext
│   │   ├── hooks/                  # useDebounce, useDocumentTitle
│   │   ├── pages/                  # Public storefront, Customer account/checkout, and Admin pages
│   │   ├── services/               # Axios API client & domain service modules
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
├── server/                         # Node.js + Express REST API
│   ├── config/                     # env.js, db.js
│   ├── controllers/                # auth, address, category, product, cart, wishlist, review, order, admin
│   ├── middleware/                 # auth.js (protect, authorize), validate.js, errorHandler.js
│   ├── models/                     # User, Address, Category, Product, Cart, Wishlist, Order, Review
│   ├── routes/                     # Modular Express routers mounted under /api/*
│   ├── tests/                      # End-to-end API integration tests (node:test)
│   ├── utils/                      # ApiError, asyncHandler, slugify, seedData
│   ├── .env.example
│   ├── app.js
│   ├── seed.js
│   ├── server.js
│   └── package.json
└── README.md
```

---

## Environment Variables

Create `server/.env` (from `server/.env.example`) and optionally `client/.env` (from `client/.env.example`). **Never commit `.env` files or secrets to GitHub.**

### `server/.env.example`
- `PORT`: Backend HTTP port (default `5000`)
- `NODE_ENV`: `development` | `production` | `test`
- `MONGO_URI`: MongoDB Atlas or local `mongod` connection string
- `USE_LOCAL_MONGO_FALLBACK`: Set to `true` in local development to automatically start a persistent local MongoDB instance via `mongodb-memory-server` (stored in `server/.local-db`) if `MONGO_URI` is unreachable
- `JWT_SECRET`: Secret key used to sign JWT access tokens
- `JWT_EXPIRES_IN`: Token lifetime (default `7d`)
- `CLIENT_URL`: Allowed frontend origin for CORS (default `http://localhost:5173`)

### `client/.env.example`
- `VITE_API_URL`: Backend API base URL (default `http://localhost:5000/api`, or uses Vite `/api` proxy in dev)

---

## Setup & Local Run Guide

### 1. Install dependencies
```bash
# Install backend dependencies
cd server
npm install

# Install frontend dependencies
cd ../client
npm install
```

### 2. Configure environment & seed demo data
```bash
cd server
cp .env.example .env    # Edit MONGO_URI & JWT_SECRET as needed (PowerShell: Copy-Item .env.example .env)
npm run seed            # Resets & seeds demo users, categories, products, reviews & sample orders
```
> Note: On first boot, `server.js` also auto-seeds sample data if the `users` and `categories` collections are empty.

### 3. Run backend & frontend
Run both servers together from the project root:
```bash
npm run dev
```
Or run them in two separate terminals:
```bash
# Terminal 1 — Backend API (http://localhost:5000)
cd server
npm run dev

# Terminal 2 — Frontend Storefront (http://localhost:5173)
cd client
npm run dev
```

### 4. Run automated backend integration tests
```bash
cd server
npm test
```

---

## Demo Credentials

Both accounts are pre-seeded (and available as one-click buttons on the Login screen):

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@shopnova.demo` | `Admin@123` |
| **Customer** | `customer@shopnova.demo` | `Customer@123` |
| **Customer 2** | `kabir@shopnova.demo` | `Customer@123` |

---

## Database Schema / Models Overview

1. **`User`**: `name`, `email` (unique), `passwordHash` (`select: false`), `role` (`customer` | `admin`), `phone`, `avatar`, `resetPasswordToken`, `resetPasswordExpires`.
2. **`Address`**: `userId` (ref `User`), `label` (`Home` | `Work` | `Other`), `fullName`, `phone`, `street`, `city`, `state`, `postalCode`, `country`, `isDefault`.
3. **`Category`**: `name`, `slug` (unique), `description`, `image`, `isActive`.
4. **`Product`**: `name`, `slug` (unique), `description`, `price`, `compareAtPrice`, `images[]`, `categoryId` (ref `Category`), `stock`, `variants { sizes[], colors[] }`, `status` (`active` | `draft` | `archived`), `isFeatured`, `ratingAverage`, `reviewCount`.
5. **`Cart`**: `userId` (ref `User`, unique), `items [{ productId, quantity, variant { size, color } }]`.
6. **`Wishlist`**: `userId` (ref `User`, unique), `productIds[]` (ref `Product`).
7. **`Order`**: `userId` (ref `User`), `orderNumber` (unique), `addressSnapshot`, `itemsSnapshot[]`, `totals { subtotal, shipping, tax, total }`, `paymentMethod` (`MockCard` | `MockUPI` | `CashOnDelivery`), `paymentStatus` (`Pending` | `Paid` | `Failed` | `Refunded`), `paymentReference`, `orderStatus` (`Placed` | `Confirmed` | `Shipped` | `Delivered` | `Cancelled`), `statusHistory[]`.
8. **`Review`**: `userId` (ref `User`), `productId` (ref `Product`), `rating` (1–5), `comment` (unique compound index on `{ userId, productId }`).

---

## API Endpoint Reference

### Authentication & Addresses
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new customer account |
| `POST` | `/api/auth/login` | Public | Authenticate user & receive JWT |
| `POST` | `/api/auth/logout` | Public | Confirm logout |
| `POST` | `/api/auth/forgot-password` | Public | Generate password reset token |
| `POST` | `/api/auth/reset-password` | Public | Reset password using token |
| `GET` | `/api/auth/me` | Protected | Fetch logged-in user profile |
| `PUT` | `/api/auth/profile` | Protected | Update name, phone, avatar |
| `PUT` | `/api/auth/change-password` | Protected | Verify old password & set new password |
| `GET/POST` | `/api/addresses` | Protected | List or create saved delivery addresses |
| `PUT/DELETE` | `/api/addresses/:id` | Protected | Update or delete an owned address |

### Catalogue, Categories & Reviews
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/categories` | Public | List active categories with product counts |
| `GET` | `/api/categories/:identifier` | Public | Fetch category by ID or slug |
| `POST/PUT/DELETE` | `/api/categories` | Admin | Create, update, or delete category |
| `GET` | `/api/products` | Public | Search, filter (`category`, `minPrice`, `maxPrice`, `inStock`, `featured`), sort, paginate |
| `GET` | `/api/products/:identifier` | Public | Fetch product details & reviews |
| `POST/PUT/DELETE` | `/api/products` | Admin | Create, update, or delete product |
| `GET` | `/api/reviews/product/:productId` | Public | Fetch reviews for a product |
| `POST` | `/api/reviews/product/:productId` | Protected | Create/update review & recalculate product rating |
| `DELETE` | `/api/reviews/:id` | Owner / Admin | Delete review & recalculate rating |

### Cart, Wishlist, Orders & Admin
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET/POST/DELETE` | `/api/cart` | Protected | Fetch persisted cart, add item (with stock check), or clear cart |
| `PUT/DELETE` | `/api/cart/:itemId` | Protected | Update quantity or remove cart item |
| `GET` | `/api/wishlist` | Protected | Fetch saved wishlist products |
| `POST` | `/api/wishlist/toggle` | Protected | Add/remove a product from wishlist |
| `DELETE` | `/api/wishlist/:productId` | Protected | Remove product from wishlist |
| `POST` | `/api/orders` | Protected | Validate stock, simulate mock payment, decrement stock atomically, create order & clear cart |
| `GET` | `/api/orders/my` | Protected | Paginated customer order history |
| `GET` | `/api/orders/:id` | Owner / Admin | Order details, address/item snapshots & status timeline |
| `PATCH` | `/api/orders/:id/cancel` | Owner / Admin | Cancel `Placed`/`Confirmed` order and restore product stock |
| `GET` | `/api/admin/stats` | Admin | Store revenue, order counts by status, low-stock alerts & recent orders |
| `GET` | `/api/admin/orders` | Admin | List/search/filter all store orders |
| `PATCH` | `/api/admin/orders/:id/status` | Admin | Update fulfilment or payment status |

---

## Mock Payment Disclaimer

This application implements a clearly labelled **Mock Payment Flow** (`MockCard`, `MockUPI`, `CashOnDelivery`) with an explicit Success/Failure simulation toggle during checkout. **No real payment cards or sensitive financial credentials are collected or stored.**
