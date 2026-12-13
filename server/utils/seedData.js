import Address from '../models/Address.js';
import Cart from '../models/Cart.js';
import Category from '../models/Category.js';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import Review from '../models/Review.js';
import User from '../models/User.js';
import Wishlist from '../models/Wishlist.js';

const CATEGORIES = [
  {
    name: 'Electronics',
    slug: 'electronics',
    description: 'Headphones, smartwatches, keyboards, and everyday tech essentials.',
    image: '/images/cat-electronics.svg',
    isActive: true,
  },
  {
    name: 'Apparel',
    slug: 'apparel',
    description: 'Everyday organic cotton tees, jackets, and tailored essentials.',
    image: '/images/cat-apparel.svg',
    isActive: true,
  },
  {
    name: 'Footwear',
    slug: 'footwear',
    description: 'Lightweight running sneakers, leather loafers, and trail shoes.',
    image: '/images/cat-footwear.svg',
    isActive: true,
  },
  {
    name: 'Home & Living',
    slug: 'home-living',
    description: 'Minimalist lamps, ceramic mugs, desk organizers, and decor.',
    image: '/images/cat-home.svg',
    isActive: true,
  },
  {
    name: 'Accessories',
    slug: 'accessories',
    description: 'Canvas backpacks, polarized sunglasses, and leather wallets.',
    image: '/images/cat-accessories.svg',
    isActive: true,
  },
];

function buildProducts(categoryMap) {
  return [
    {
      name: 'AeroSound ANC Wireless Headphones',
      slug: 'aerosound-anc-wireless-headphones',
      description:
        'Over-ear studio headphones featuring hybrid active noise cancellation, 40-hour battery life, multipoint Bluetooth 5.3 pairing, and memory-foam ear cushions for all-day comfort.',
      price: 149.99,
      compareAtPrice: 189.99,
      images: ['/images/prod-headphones.svg', '/images/prod-headphones-alt.svg'],
      categoryId: categoryMap.electronics,
      stock: 28,
      variants: { sizes: ['Standard'], colors: ['Matte Black', 'Silver Mist', 'Navy'] },
      status: 'active',
      isFeatured: true,
    },
    {
      name: 'PulseFit Pro Smartwatch',
      slug: 'pulsefit-pro-smartwatch',
      description:
        'AMOLED fitness and health smartwatch with continuous heart-rate tracking, dual-band GPS, 7-day battery, and 5ATM water resistance.',
      price: 199.0,
      compareAtPrice: 229.0,
      images: ['/images/prod-watch.svg', '/images/prod-watch-alt.svg'],
      categoryId: categoryMap.electronics,
      stock: 16,
      variants: { sizes: ['41mm', '45mm'], colors: ['Graphite', 'Champagne Gold'] },
      status: 'active',
      isFeatured: true,
    },
    {
      name: 'KeyCraft 75% Mechanical Keyboard',
      slug: 'keycraft-75-mechanical-keyboard',
      description:
        'Compact hot-swappable aluminum mechanical keyboard with PBT keycaps, gasket mount acoustics, and USB-C + wireless connectivity.',
      price: 119.5,
      compareAtPrice: null,
      images: ['/images/prod-keyboard.svg'],
      categoryId: categoryMap.electronics,
      stock: 4,
      variants: { sizes: ['75% Compact'], colors: ['Carbon Gray', 'Retro Ivory'] },
      status: 'active',
      isFeatured: false,
    },
    {
      name: 'Nimbus Everyday Merino Hoodie',
      slug: 'nimbus-everyday-merino-hoodie',
      description:
        'Breathable mid-weight merino-cotton blend pullover hoodie engineered for temperature regulation, soft drape, and wrinkle resistance.',
      price: 78.0,
      compareAtPrice: 95.0,
      images: ['/images/prod-hoodie.svg', '/images/prod-hoodie-alt.svg'],
      categoryId: categoryMap.apparel,
      stock: 42,
      variants: { sizes: ['S', 'M', 'L', 'XL'], colors: ['Charcoal', 'Sage Green', 'Oatmeal'] },
      status: 'active',
      isFeatured: true,
    },
    {
      name: 'Essential Supima Crewneck Tee',
      slug: 'essential-supima-crewneck-tee',
      description:
        'Extra-long-staple Supima cotton t-shirt with pre-shrunk jersey knit, reinforced collar ribbing, and a relaxed tailored silhouette.',
      price: 32.0,
      compareAtPrice: null,
      images: ['/images/prod-tee.svg'],
      categoryId: categoryMap.apparel,
      stock: 65,
      variants: { sizes: ['XS', 'S', 'M', 'L', 'XL'], colors: ['White', 'Midnight', 'Terracotta'] },
      status: 'active',
      isFeatured: false,
    },
    {
      name: 'Ridgeway Weatherproof Field Jacket',
      slug: 'ridgeway-weatherproof-field-jacket',
      description:
        'Three-layer breathable shell jacket with sealed seams, storm flap, adjustable cuffs, and six utility pockets for city or trail commutes.',
      price: 164.0,
      compareAtPrice: 198.0,
      images: ['/images/prod-jacket.svg'],
      categoryId: categoryMap.apparel,
      stock: 3,
      variants: { sizes: ['S', 'M', 'L', 'XL'], colors: ['Olive', 'Slate Blue'] },
      status: 'active',
      isFeatured: false,
    },
    {
      name: 'StrideLite Knit Running Sneakers',
      slug: 'stridelite-knit-running-sneakers',
      description:
        'Responsive nitrogen-infused foam midsole paired with a breathable engineered knit upper and high-traction rubber outsole.',
      price: 128.0,
      compareAtPrice: 150.0,
      images: ['/images/prod-sneakers.svg', '/images/prod-sneakers-alt.svg'],
      categoryId: categoryMap.footwear,
      stock: 24,
      variants: {
        sizes: ['US 7', 'US 8', 'US 9', 'US 10', 'US 11'],
        colors: ['Cloud White', 'Cobalt', 'Obsidian'],
      },
      status: 'active',
      isFeatured: true,
    },
    {
      name: 'TerraWalk Suede Chelsea Boots',
      slug: 'terrawalk-suede-chelsea-boots',
      description:
        'Water-repellent Italian suede Chelsea boots built with Goodyear welt construction and cushioned cork footbeds.',
      price: 175.0,
      compareAtPrice: null,
      images: ['/images/prod-boots.svg'],
      categoryId: categoryMap.footwear,
      stock: 11,
      variants: { sizes: ['US 8', 'US 9', 'US 10', 'US 11'], colors: ['Espresso', 'Sand'] },
      status: 'active',
      isFeatured: false,
    },
    {
      name: 'Lumina Brass & Matte Desk Lamp',
      slug: 'lumina-brass-matte-desk-lamp',
      description:
        'Architect-style LED desk lamp with stepless touch dimming, warm-to-daylight color temperature control, and weighted brushed-brass base.',
      price: 68.0,
      compareAtPrice: 85.0,
      images: ['/images/prod-lamp.svg'],
      categoryId: categoryMap['home-living'],
      stock: 19,
      variants: { sizes: ['Standard'], colors: ['Matte Black & Brass', 'Warm White'] },
      status: 'active',
      isFeatured: true,
    },
    {
      name: 'Kyoto Stoneware Pour-Over Set',
      slug: 'kyoto-stoneware-pour-over-set',
      description:
        'Hand-glazed ceramic coffee dripper and matching 500ml carafe designed for clean extraction and heat retention.',
      price: 46.0,
      compareAtPrice: null,
      images: ['/images/prod-ceramic.svg'],
      categoryId: categoryMap['home-living'],
      stock: 30,
      variants: { sizes: ['500ml'], colors: ['Speckled Cream', 'Charcoal Slate'] },
      status: 'active',
      isFeatured: false,
    },
    {
      name: 'Voyager Waxed Canvas Backpack',
      slug: 'voyager-waxed-canvas-backpack',
      description:
        '22L commuter and travel backpack crafted from weather-resistant waxed canvas with padded 16-inch laptop sleeve and hidden passport pocket.',
      price: 94.0,
      compareAtPrice: 115.0,
      images: ['/images/prod-backpack.svg'],
      categoryId: categoryMap.accessories,
      stock: 22,
      variants: { sizes: ['22L'], colors: ['Field Tan', 'Charcoal', 'Forest'] },
      status: 'active',
      isFeatured: true,
    },
    {
      name: 'Solstice Polarized Acetate Sunglasses',
      slug: 'solstice-polarized-acetate-sunglasses',
      description:
        'Hand-finished plant-based acetate frames with UV400 polarized lenses and anti-reflective inner coating. Includes hardshell travel case.',
      price: 59.0,
      compareAtPrice: null,
      images: ['/images/prod-sunglasses.svg'],
      categoryId: categoryMap.accessories,
      stock: 5,
      variants: { sizes: ['Medium Fit'], colors: ['Tortoise', 'Jet Black'] },
      status: 'active',
      isFeatured: false,
    },
  ];
}

export async function seedDatabase({ reset = false } = {}) {
  if (reset) {
    await Promise.all([
      User.deleteMany({}),
      Address.deleteMany({}),
      Category.deleteMany({}),
      Product.deleteMany({}),
      Cart.deleteMany({}),
      Wishlist.deleteMany({}),
      Order.deleteMany({}),
      Review.deleteMany({}),
    ]);
  }

  const adminPasswordHash = await User.hashPassword('Admin@123');
  const customerPasswordHash = await User.hashPassword('Customer@123');

  const [adminUser, customerUser, secondCustomer] = await User.insertMany([
    {
      name: 'Aarav Mehta (Admin)',
      email: 'admin@shopnova.demo',
      passwordHash: adminPasswordHash,
      role: 'admin',
      phone: '+91 98765 00001',
    },
    {
      name: 'Riya Sharma',
      email: 'customer@shopnova.demo',
      passwordHash: customerPasswordHash,
      role: 'customer',
      phone: '+91 98765 11223',
    },
    {
      name: 'Kabir Nair',
      email: 'kabir@shopnova.demo',
      passwordHash: customerPasswordHash,
      role: 'customer',
      phone: '+91 98765 44556',
    },
  ]);

  const [homeAddr] = await Address.insertMany([
    {
      userId: customerUser._id,
      label: 'Home',
      fullName: 'Riya Sharma',
      phone: '+91 98765 11223',
      street: '42 Indiranagar 100 Feet Road, Apt 4B',
      city: 'Bengaluru',
      state: 'Karnataka',
      postalCode: '560038',
      country: 'India',
      isDefault: true,
    },
    {
      userId: customerUser._id,
      label: 'Work',
      fullName: 'Riya Sharma',
      phone: '+91 98765 11223',
      street: 'Level 7, Horizon Tech Park, Bellandur',
      city: 'Bengaluru',
      state: 'Karnataka',
      postalCode: '560103',
      country: 'India',
      isDefault: false,
    },
  ]);

  const createdCategories = await Category.insertMany(CATEGORIES);
  const categoryMap = {};
  for (const cat of createdCategories) {
    categoryMap[cat.slug] = cat._id;
  }

  const createdProducts = await Product.insertMany(buildProducts(categoryMap));

  // Add realistic reviews and update ratings
  const reviewsToInsert = [
    {
      userId: customerUser._id,
      productId: createdProducts[0]._id,
      rating: 5,
      comment:
        'Noise cancellation is super crisp on flights and the battery easily lasted my entire work week.',
    },
    {
      userId: secondCustomer._id,
      productId: createdProducts[0]._id,
      rating: 4,
      comment: 'Very comfortable ear cups and clean balanced sound signature.',
    },
    {
      userId: customerUser._id,
      productId: createdProducts[3]._id,
      rating: 5,
      comment: 'Softest hoodie I own. Fits true to size and holds shape after washing.',
    },
    {
      userId: secondCustomer._id,
      productId: createdProducts[6]._id,
      rating: 5,
      comment: 'Lightweight and bouncy for 10K runs. Zero break-in time needed.',
    },
  ];

  await Review.insertMany(reviewsToInsert);

  // Sync ratingAverage and reviewCount for reviewed products
  const ratingUpdates = [
    { id: createdProducts[0]._id, ratingAverage: 4.5, reviewCount: 2 },
    { id: createdProducts[3]._id, ratingAverage: 5, reviewCount: 1 },
    { id: createdProducts[6]._id, ratingAverage: 5, reviewCount: 1 },
  ];
  await Promise.all(
    ratingUpdates.map((r) =>
      Product.findByIdAndUpdate(r.id, {
        ratingAverage: r.ratingAverage,
        reviewCount: r.reviewCount,
      })
    )
  );

  // Sample Wishlist & Cart for demo customer
  await Wishlist.create({
    userId: customerUser._id,
    productIds: [createdProducts[1]._id, createdProducts[8]._id],
  });

  await Cart.create({
    userId: customerUser._id,
    items: [
      {
        productId: createdProducts[4]._id,
        quantity: 2,
        variant: { size: 'M', color: 'Midnight' },
      },
    ],
  });

  // Sample historical orders so Order History & Admin Dashboard show rich data right away
  await Order.insertMany([
    {
      userId: customerUser._id,
      orderNumber: 'ORD-20261201-DEMO01',
      addressSnapshot: {
        label: homeAddr.label,
        fullName: homeAddr.fullName,
        phone: homeAddr.phone,
        street: homeAddr.street,
        city: homeAddr.city,
        state: homeAddr.state,
        postalCode: homeAddr.postalCode,
        country: homeAddr.country,
      },
      itemsSnapshot: [
        {
          productId: createdProducts[0]._id,
          name: createdProducts[0].name,
          image: createdProducts[0].images[0],
          price: createdProducts[0].price,
          quantity: 1,
          variant: { size: 'Standard', color: 'Matte Black' },
          lineTotal: createdProducts[0].price,
        },
      ],
      totals: {
        subtotal: 149.99,
        shipping: 0,
        tax: 12.0,
        total: 161.99,
      },
      paymentMethod: 'MockCard',
      paymentStatus: 'Paid',
      paymentReference: 'MOCK-DEMO8812',
      orderStatus: 'Delivered',
      statusHistory: [
        { status: 'Placed', note: 'Order placed via MockCard (Paid)', updatedAt: new Date(Date.now() - 6 * 86400000) },
        { status: 'Confirmed', note: 'Order confirmed by Admin', updatedAt: new Date(Date.now() - 5 * 86400000) },
        { status: 'Shipped', note: 'Dispatched via Express Courier', updatedAt: new Date(Date.now() - 3 * 86400000) },
        { status: 'Delivered', note: 'Delivered to recipient', updatedAt: new Date(Date.now() - 1 * 86400000) },
      ],
    },
    {
      userId: secondCustomer._id,
      orderNumber: 'ORD-20261210-DEMO02',
      addressSnapshot: {
        label: 'Home',
        fullName: 'Kabir Nair',
        phone: '+91 98765 44556',
        street: '19 Marine Drive Promenade',
        city: 'Mumbai',
        state: 'Maharashtra',
        postalCode: '400020',
        country: 'India',
      },
      itemsSnapshot: [
        {
          productId: createdProducts[6]._id,
          name: createdProducts[6].name,
          image: createdProducts[6].images[0],
          price: createdProducts[6].price,
          quantity: 1,
          variant: { size: 'US 9', color: 'Cobalt' },
          lineTotal: createdProducts[6].price,
        },
        {
          productId: createdProducts[10]._id,
          name: createdProducts[10].name,
          image: createdProducts[10].images[0],
          price: createdProducts[10].price,
          quantity: 1,
          variant: { size: '22L', color: 'Field Tan' },
          lineTotal: createdProducts[10].price,
        },
      ],
      totals: {
        subtotal: 222.0,
        shipping: 0,
        tax: 17.76,
        total: 239.76,
      },
      paymentMethod: 'MockUPI',
      paymentStatus: 'Paid',
      paymentReference: 'MOCK-DEMO9941',
      orderStatus: 'Confirmed',
      statusHistory: [
        { status: 'Placed', note: 'Order placed via MockUPI (Paid)', updatedAt: new Date(Date.now() - 2 * 86400000) },
        { status: 'Confirmed', note: 'Order confirmed by Admin', updatedAt: new Date(Date.now() - 1 * 86400000) },
      ],
    },
  ]);

  return {
    adminEmail: adminUser.email,
    customerEmail: customerUser.email,
    categoriesCount: createdCategories.length,
    productsCount: createdProducts.length,
  };
}

export async function ensureSeededIfEmpty() {
  const [userCount, categoryCount] = await Promise.all([
    User.countDocuments(),
    Category.countDocuments(),
  ]);

  if (userCount === 0 && categoryCount === 0) {
    console.log('Empty database detected. Seeding initial demo store data...');
    const summary = await seedDatabase({ reset: false });
    console.log('Seed complete:', summary);
  }
}
