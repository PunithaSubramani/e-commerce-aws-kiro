const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, 'shop.db'));

// Enable WAL mode for better performance
db.pragma('journal_mode = WAL');

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    emoji TEXT NOT NULL,
    description TEXT NOT NULL,
    price REAL NOT NULL,
    category TEXT NOT NULL,
    rating REAL DEFAULT 4.0,
    review_count INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS reviews (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER NOT NULL,
    author TEXT NOT NULL,
    rating INTEGER NOT NULL,
    comment TEXT NOT NULL,
    date TEXT NOT NULL,
    FOREIGN KEY (product_id) REFERENCES products(id)
  );

  CREATE TABLE IF NOT EXISTS cart (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER NOT NULL,
    quantity INTEGER NOT NULL DEFAULT 1,
    added_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (product_id) REFERENCES products(id)
  );
`);

// Seed products if empty
const count = db.prepare('SELECT COUNT(*) as c FROM products').get();
if (count.c === 0) {
  const insertProduct = db.prepare(`
    INSERT INTO products (name, emoji, description, price, category, rating, review_count)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const products = [
    ['Wireless Headphones', '🎧', 'Premium noise-cancelling wireless headphones with 30-hour battery life and crystal-clear sound quality.', 79.99, 'Electronics', 4.5, 128],
    ['Running Shoes', '👟', 'Lightweight and breathable running shoes with advanced cushioning technology for maximum comfort.', 59.99, 'Footwear', 4.3, 95],
    ['Coffee Maker', '☕', 'Programmable 12-cup coffee maker with built-in grinder and thermal carafe to keep coffee hot for hours.', 49.99, 'Kitchen', 4.6, 214],
    ['Yoga Mat', '🧘', 'Eco-friendly non-slip yoga mat with alignment lines, 6mm thick for joint support during any workout.', 29.99, 'Sports', 4.4, 76],
    ['Sunglasses', '🕶️', 'Polarized UV400 sunglasses with lightweight titanium frame, perfect for outdoor activities.', 34.99, 'Accessories', 4.2, 53],
    ['Backpack', '🎒', 'Water-resistant 30L backpack with laptop compartment, USB charging port, and ergonomic shoulder straps.', 44.99, 'Bags', 4.7, 189],
    ['Smart Watch', '⌚', 'Feature-packed smartwatch with health monitoring, GPS, 5-day battery life, and 50+ workout modes.', 129.99, 'Electronics', 4.5, 302],
    ['Potted Plant', '🌿', 'Low-maintenance indoor succulent collection — perfect for brightening up any desk or living space.', 19.99, 'Home & Garden', 4.8, 441],
    ['Cookbook', '📚', 'Best-selling cookbook with 200+ easy weeknight recipes from around the world, beautifully illustrated.', 24.99, 'Books', 4.6, 167],
    ['Bluetooth Speaker', '🔊', 'Waterproof portable Bluetooth speaker with 360° surround sound and 20-hour playtime.', 39.99, 'Electronics', 4.4, 258],
    ['Scented Candle', '🕯️', 'Hand-poured soy wax candle with calming lavender and vanilla scent, 60-hour burn time.', 14.99, 'Home Decor', 4.7, 523],
    ['Laptop Stand', '💻', 'Adjustable aluminum laptop stand with 6 height settings, compatible with all laptops up to 17 inches.', 32.99, 'Office', 4.5, 88],
    ['Water Bottle', '🍶', 'Insulated stainless steel water bottle that keeps drinks cold 24 hours and hot 12 hours, 32oz.', 22.99, 'Sports', 4.6, 374],
    ['Desk Lamp', '💡', 'LED desk lamp with 5 color modes, touch dimmer, USB charging port, and flexible gooseneck arm.', 27.99, 'Office', 4.3, 112],
    ['Sneakers', '👠', 'Stylish high-top canvas sneakers available in 12 colors, with cushioned insole for all-day comfort.', 42.99, 'Footwear', 4.1, 67],
    ['Puzzle', '🧩', '1000-piece jigsaw puzzle featuring a stunning world map illustration, great for all ages.', 17.99, 'Toys & Games', 4.5, 93],
    ['Cheese Board', '🧀', 'Bamboo cheese board set with 4 stainless steel knives, perfect for entertaining and gifting.', 36.99, 'Kitchen', 4.8, 201],
    ['Resistance Bands', '💪', 'Set of 5 resistance bands with varying tension levels, ideal for home workouts and physical therapy.', 18.99, 'Sports', 4.4, 145],
    ['Throw Pillow', '🛋️', 'Soft velvet decorative throw pillow with removable cover, available in 8 colors, 18x18 inches.', 21.99, 'Home Decor', 4.3, 88],
    ['Herb Garden Kit', '🌱', 'Complete indoor herb garden starter kit with seeds, pots, soil, and grow light — grow basil, mint & more.', 38.99, 'Home & Garden', 4.6, 156],
  ];

  const insertMany = db.transaction((items) => {
    for (const item of items) insertProduct.run(...item);
  });
  insertMany(products);

  // Seed sample reviews
  const insertReview = db.prepare(`
    INSERT INTO reviews (product_id, author, rating, comment, date)
    VALUES (?, ?, ?, ?, ?)
  `);

  const reviews = [
    [1, 'Alex M.', 5, 'Absolutely love these headphones! The noise cancellation is top-notch and battery lasts forever.', '2026-04-15'],
    [1, 'Sarah K.', 4, 'Great sound quality. Comfortable for long sessions. Slightly pricey but worth it.', '2026-03-22'],
    [1, 'James T.', 5, 'Best headphones I have ever owned. Crystal clear audio and super comfortable.', '2026-02-10'],
    [2, 'Maria L.', 5, 'These shoes are incredibly comfortable. I ran a 10K in them and my feet felt great!', '2026-04-01'],
    [2, 'Tom B.', 4, 'Good quality and lightweight. Runs slightly small so order half a size up.', '2026-03-18'],
    [3, 'Linda P.', 5, 'Makes the best coffee every morning. The built-in grinder is a game changer.', '2026-04-20'],
    [3, 'Chris R.', 4, 'Easy to use and clean. Coffee stays hot for hours in the thermal carafe.', '2026-03-05'],
    [4, 'Yoga Fan', 5, 'Perfect thickness and grip. Does not slip even during hot yoga sessions.', '2026-04-12'],
    [5, 'Beach Lover', 4, 'Stylish and effective polarization. Great for driving and outdoor sports.', '2026-03-30'],
    [6, 'Student Life', 5, 'Fits my 15-inch laptop perfectly. The USB port is super convenient on campus.', '2026-04-08'],
    [7, 'Fitness Pro', 5, 'Tracks everything accurately. Battery life is impressive and the GPS is spot on.', '2026-04-25'],
    [8, 'Plant Mom', 5, 'Arrived healthy and well-packaged. They are thriving on my windowsill!', '2026-04-18'],
    [9, 'Home Chef', 5, 'Tried 20+ recipes already. Clear instructions and delicious results every time.', '2026-03-14'],
    [10, 'Music Lover', 4, 'Surprisingly loud for its size. Waterproof feature saved it at the beach.', '2026-04-22'],
  ];

  const insertReviews = db.transaction((items) => {
    for (const item of items) insertReview.run(...item);
  });
  insertReviews(reviews);
}

module.exports = db;
