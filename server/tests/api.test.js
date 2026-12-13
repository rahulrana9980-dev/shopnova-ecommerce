import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../app.js';
import { seedDatabase } from '../utils/seedData.js';

let mongod;
let server;
let baseUrl;

let customerToken = '';
let adminToken = '';
let seededProductId = '';
let createdProductId = '';
let createdCategoryId = '';
let createdAddressId = '';
let createdOrderId = '';

async function request(path, { method = 'GET', token, body } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  return { status: res.status, data };
}

before(async () => {
  process.env.NODE_ENV = 'test';
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
  await seedDatabase({ reset: true });

  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}/api`;
      resolve();
    });
  });
});

after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await mongoose.disconnect();
  if (mongod) {
    await mongod.stop();
  }
});

describe('E-Commerce Platform API End-to-End', () => {
  it('health endpoint returns ok', async () => {
    const { status, data } = await request('/health');
    assert.equal(status, 200);
    assert.equal(data.status, 'ok');
  });

  it('registers a new customer with forced customer role and blocks duplicate email', async () => {
    const res1 = await request('/auth/register', {
      method: 'POST',
      body: {
        name: 'Test Shopper',
        email: 'shopper@test.dev',
        password: 'Password123',
        role: 'admin', // Should be ignored by server
      },
    });
    assert.equal(res1.status, 201);
    assert.equal(res1.data.user.role, 'customer');
    assert.ok(res1.data.token);

    const resDup = await request('/auth/register', {
      method: 'POST',
      body: {
        name: 'Duplicate',
        email: 'shopper@test.dev',
        password: 'Password123',
      },
    });
    assert.equal(resDup.status, 409);
  });

  it('logs in seeded customer and admin accounts', async () => {
    const cust = await request('/auth/login', {
      method: 'POST',
      body: { email: 'customer@shopnova.demo', password: 'Customer@123' },
    });
    assert.equal(cust.status, 200);
    assert.equal(cust.data.user.role, 'customer');
    customerToken = cust.data.token;

    const adm = await request('/auth/login', {
      method: 'POST',
      body: { email: 'admin@shopnova.demo', password: 'Admin@123' },
    });
    assert.equal(adm.status, 200);
    assert.equal(adm.data.user.role, 'admin');
    adminToken = adm.data.token;
  });

  it('enforces authentication (401) and admin authorization (403) on backend routes', async () => {
    const unauth = await request('/cart');
    assert.equal(unauth.status, 401);

    const forbidden = await request('/admin/stats', { token: customerToken });
    assert.equal(forbidden.status, 403);

    const allowed = await request('/admin/stats', { token: adminToken });
    assert.equal(allowed.status, 200);
    assert.ok(typeof allowed.data.stats.totalRevenue === 'number');
  });

  it('lists, searches, and filters public products', async () => {
    const list = await request('/products?limit=5&sort=price_asc');
    assert.equal(list.status, 200);
    assert.ok(list.data.products.length > 0);
    seededProductId = list.data.products[0]._id;

    const search = await request('/products?search=AeroSound');
    assert.equal(search.status, 200);
    assert.equal(search.data.products.length, 1);
  });

  it('allows admin to create category and product, then customer adds to cart & wishlist', async () => {
    const catRes = await request('/categories', {
      method: 'POST',
      token: adminToken,
      body: { name: 'Stationery', description: 'Notebooks and pens' },
    });
    assert.equal(catRes.status, 201);
    createdCategoryId = catRes.data.category._id;

    const prodRes = await request('/products', {
      method: 'POST',
      token: adminToken,
      body: {
        name: 'Dot Grid Notebook',
        description: 'Hardcover 120gsm dot grid notebook.',
        price: 24.5,
        categoryId: createdCategoryId,
        stock: 5,
        variants: { sizes: ['A5'], colors: ['Forest'] },
        images: ['/images/prod-ceramic.svg'],
      },
    });
    assert.equal(prodRes.status, 201);
    createdProductId = prodRes.data.product._id;

    // Exceeding stock in cart should fail with 400
    const overStock = await request('/cart', {
      method: 'POST',
      token: customerToken,
      body: { productId: createdProductId, quantity: 9 },
    });
    assert.equal(overStock.status, 400);

    // Valid add to cart
    await request('/cart', { method: 'DELETE', token: customerToken });
    const addCart = await request('/cart', {
      method: 'POST',
      token: customerToken,
      body: {
        productId: createdProductId,
        quantity: 2,
        variant: { size: 'A5', color: 'Forest' },
      },
    });
    assert.equal(addCart.status, 201);
    assert.equal(addCart.data.cart.itemCount, 2);

    // Wishlist toggle
    const wish = await request('/wishlist/toggle', {
      method: 'POST',
      token: customerToken,
      body: { productId: seededProductId },
    });
    assert.equal(wish.status, 200);
  });

  it('handles mock payment failure cleanly and completes successful checkout with stock decrement', async () => {
    const addrRes = await request('/addresses', {
      method: 'POST',
      token: customerToken,
      body: {
        label: 'Work',
        fullName: 'Riya Sharma',
        phone: '9876511223',
        street: '100 MG Road',
        city: 'Bengaluru',
        state: 'KA',
        postalCode: '560001',
        country: 'India',
      },
    });
    assert.equal(addrRes.status, 201);
    createdAddressId = addrRes.data.address._id;

    // Simulate payment failure -> 402, cart remains intact
    const failedOrder = await request('/orders', {
      method: 'POST',
      token: customerToken,
      body: {
        addressId: createdAddressId,
        paymentMethod: 'MockCard',
        simulatePaymentOutcome: 'fail',
      },
    });
    assert.equal(failedOrder.status, 402);

    // Simulate payment success -> 201, stock decremented from 5 to 3, cart cleared
    const successOrder = await request('/orders', {
      method: 'POST',
      token: customerToken,
      body: {
        addressId: createdAddressId,
        paymentMethod: 'MockCard',
        simulatePaymentOutcome: 'success',
      },
    });
    assert.equal(successOrder.status, 201);
    assert.equal(successOrder.data.order.paymentStatus, 'Paid');
    assert.equal(successOrder.data.order.orderStatus, 'Placed');
    createdOrderId = successOrder.data.order._id;

    const prodAfter = await request(`/products/${createdProductId}`);
    assert.equal(prodAfter.data.product.stock, 3);

    const cartAfter = await request('/cart', { token: customerToken });
    assert.equal(cartAfter.data.cart.itemCount, 0);
  });

  it('cancels eligible order and restores product stock', async () => {
    const cancelRes = await request(`/orders/${createdOrderId}/cancel`, {
      method: 'PATCH',
      token: customerToken,
      body: { reason: 'Changed mind' },
    });
    assert.equal(cancelRes.status, 200);
    assert.equal(cancelRes.data.order.orderStatus, 'Cancelled');
    assert.equal(cancelRes.data.order.paymentStatus, 'Refunded');

    const prodRestored = await request(`/products/${createdProductId}`);
    assert.equal(prodRestored.data.product.stock, 5);
  });

  it('supports product reviews and admin product/category deletion cleanup', async () => {
    const revRes = await request(`/reviews/product/${createdProductId}`, {
      method: 'POST',
      token: customerToken,
      body: { rating: 5, comment: 'Thick paper and crisp dot grid!' },
    });
    assert.equal(revRes.status, 201);

    const prodWithRating = await request(`/products/${createdProductId}`);
    assert.equal(prodWithRating.data.product.ratingAverage, 5);
    assert.equal(prodWithRating.data.product.reviewCount, 1);

    // Deleting category with linked product should return 400
    const blockedCatDel = await request(`/categories/${createdCategoryId}`, {
      method: 'DELETE',
      token: adminToken,
    });
    assert.equal(blockedCatDel.status, 400);

    // Delete product then delete category
    const prodDel = await request(`/products/${createdProductId}`, {
      method: 'DELETE',
      token: adminToken,
    });
    assert.equal(prodDel.status, 200);

    const catDel = await request(`/categories/${createdCategoryId}`, {
      method: 'DELETE',
      token: adminToken,
    });
    assert.equal(catDel.status, 200);
  });
});
