const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const dbPath = process.env.DB_PATH
  ? path.resolve(process.env.DB_PATH)
  : path.join(__dirname, 'shopzone.db');

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Failed to connect to SQLite database:', err.message);
  } else {
    console.log('Connected to SQLite database at:', dbPath);
  }
});

const run = (sql, params = []) =>
  new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve({ id: this.lastID, changes: this.changes });
    });
  });

const get = (sql, params = []) =>
  new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });

const all = (sql, params = []) =>
  new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });

const sampleProducts = [
  {
    name: 'Sony WH-1000XM5 Wireless Noise Cancelling Headphones',
    category: 'Electronics',
    brand: 'Sony',
    price: 29990,
    original_price: 34990,
    rating: 4.7,
    reviews_count: 1428,
    stock: 25,
    badge: 'Best Seller',
    image_url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
    description: 'Industry-leading noise cancellation with dual processors, 30-hour battery life, crystal-clear hands-free calling, and ultra-comfortable lightweight design.',
    specs: JSON.stringify({ Battery: '30 Hours', Connectivity: 'Bluetooth 5.2', Weight: '250g', Warranty: '1 Year' })
  },
  {
    name: 'Apple Watch Series 9 GPS 45mm Smartwatch',
    category: 'Electronics',
    brand: 'Apple',
    price: 41900,
    original_price: 44900,
    rating: 4.8,
    reviews_count: 982,
    stock: 18,
    badge: 'Top Rated',
    image_url: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=800&q=80',
    description: 'Brighter Always-On Retina display, S9 SiP chip, double tap gesture, blood oxygen and ECG monitoring, and seamless iPhone integration.',
    specs: JSON.stringify({ Display: '45mm Retina', WaterResistance: '50m', Chip: 'S9 SiP', Battery: '18 Hours' })
  },
  {
    name: 'HP Pavilion 15.6" FHD Laptop (Ryzen 5, 16GB RAM, 512GB SSD)',
    category: 'Electronics',
    brand: 'HP',
    price: 54990,
    original_price: 68990,
    rating: 4.4,
    reviews_count: 615,
    stock: 12,
    badge: 'Limited Deal',
    image_url: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=800&q=80',
    description: 'Sleek everyday laptop powered by AMD Ryzen 5 processor, crisp Full HD micro-edge display, backlit keyboard, and fast-charge battery.',
    specs: JSON.stringify({ Processor: 'AMD Ryzen 5', Memory: '16GB DDR4', Storage: '512GB NVMe SSD', OS: 'Windows 11' })
  },
  {
    name: 'Mechanical RGB Gaming Keyboard (Tactile Blue Switches)',
    category: 'Electronics',
    brand: 'KeyCraft',
    price: 3499,
    original_price: 5499,
    rating: 4.5,
    reviews_count: 412,
    stock: 40,
    badge: 'Choice',
    image_url: 'https://images.unsplash.com/photo-1511467687858-23d96c32e4ae?auto=format&fit=crop&w=800&q=80',
    description: 'Compact tenkeyless mechanical keyboard with customizable per-key RGB lighting, anti-ghosting N-key rollover, and detachable braided USB-C cable.',
    specs: JSON.stringify({ Switches: 'Tactile Blue', Layout: '87 Keys (TKL)', Backlight: 'RGB', Interface: 'USB-C' })
  },
  {
    name: 'Nike Air Max Running Shoes for Men',
    category: 'Fashion',
    brand: 'Nike',
    price: 6495,
    original_price: 8995,
    rating: 4.6,
    reviews_count: 1120,
    stock: 30,
    badge: 'Best Seller',
    image_url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80',
    description: 'Breathable engineered mesh upper paired with responsive Air Max heel cushioning for all-day comfort on runs or casual outings.',
    specs: JSON.stringify({ Material: 'Mesh & Synthetic', Sole: 'Rubber Air Unit', Closure: 'Lace-Up', Color: 'Crimson Red' })
  },
  {
    name: 'Classic Aviator Polarized UV400 Sunglasses',
    category: 'Fashion',
    brand: 'RayStyle',
    price: 1499,
    original_price: 2999,
    rating: 4.3,
    reviews_count: 534,
    stock: 50,
    badge: '50% Off',
    image_url: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=800&q=80',
    description: 'Lightweight metal frame aviator sunglasses featuring anti-glare polarized lenses with 100% UV400 protection and hard travel case.',
    specs: JSON.stringify({ Lens: 'Polarized UV400', Frame: 'Stainless Steel', Fit: 'Unisex Standard', Case: 'Included' })
  },
  {
    name: 'Minimalist Leather Analog Wrist Watch',
    category: 'Fashion',
    brand: 'ChronoLux',
    price: 2799,
    original_price: 4599,
    rating: 4.4,
    reviews_count: 329,
    stock: 22,
    badge: 'Trending',
    image_url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
    description: 'Clean white dial quartz watch with genuine brown leather strap, scratch-resistant mineral glass, and 3 ATM splash resistance.',
    specs: JSON.stringify({ Movement: 'Japanese Quartz', Strap: 'Genuine Leather', DialSize: '40mm', Warranty: '2 Years' })
  },
  {
    name: 'Water-Resistant Urban Laptop Backpack (28L)',
    category: 'Fashion',
    brand: 'GearPack',
    price: 1899,
    original_price: 3299,
    rating: 4.5,
    reviews_count: 876,
    stock: 38,
    badge: 'Choice',
    image_url: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80',
    description: 'Ergonomic daily commuter backpack with padded 15.6" laptop sleeve, hidden anti-theft pocket, luggage strap, and durable polyester fabric.',
    specs: JSON.stringify({ Capacity: '28 Liters', LaptopFit: 'Up to 15.6"', Fabric: 'Water-Resistant Polyester', Weight: '680g' })
  },
  {
    name: 'Ceramic Pour-Over Coffee Maker & Carafe Set',
    category: 'Home & Kitchen',
    brand: 'BrewCraft',
    price: 2199,
    original_price: 3199,
    rating: 4.7,
    reviews_count: 284,
    stock: 20,
    badge: 'Top Rated',
    image_url: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=800&q=80',
    description: 'Handcrafted borosilicate glass carafe with reusable stainless steel cone filter and heat-safe silicone collar for rich barista-style coffee.',
    specs: JSON.stringify({ Capacity: '600ml', Material: 'Borosilicate Glass', Filter: 'Stainless Steel', DishwasherSafe: 'Yes' })
  },
  {
    name: 'Modern Wooden LED Table Lamp (Warm White)',
    category: 'Home & Kitchen',
    brand: 'LumaHome',
    price: 1699,
    original_price: 2499,
    rating: 4.4,
    reviews_count: 196,
    stock: 28,
    badge: 'New Arrival',
    image_url: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80',
    description: 'Minimalist bedside and study lamp with solid ash wood base, linen shade, touch dimmer control, and energy-saving warm LED bulb.',
    specs: JSON.stringify({ Power: '9W LED', Base: 'Solid Wood', Dimming: '3-Level Touch', ColorTemp: '3000K Warm' })
  },
  {
    name: 'Stainless Steel Vacuum Insulated Bottle (1L)',
    category: 'Home & Kitchen',
    brand: 'HydroPure',
    price: 899,
    original_price: 1499,
    rating: 4.6,
    reviews_count: 1650,
    stock: 60,
    badge: 'Best Seller',
    image_url: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=800&q=80',
    description: 'Double-wall copper insulated flask keeps drinks ice-cold for 24 hours or steaming hot for 12 hours. Leak-proof BPA-free matte finish.',
    specs: JSON.stringify({ Capacity: '1000ml', Material: '304 Stainless Steel', Insulation: '24h Cold / 12h Hot', Finish: 'Matte Powder' })
  },
  {
    name: 'Indoor Succulent Planter Trio with Ceramic Pots',
    category: 'Home & Kitchen',
    brand: 'GreenNest',
    price: 1199,
    original_price: 1799,
    rating: 4.5,
    reviews_count: 241,
    stock: 19,
    badge: 'Eco Pick',
    image_url: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=800&q=80',
    description: 'Set of three minimalist white ceramic planters with bamboo drip trays and drainage holes—ideal for desks, shelves, and balconies.',
    specs: JSON.stringify({ Pieces: '3 Pots + 3 Trays', Material: 'Glazed Ceramic', Drainage: 'Yes', Size: '3.5 inch' })
  },
  {
    name: 'Atomic Habits by James Clear (Hardcover)',
    category: 'Books',
    brand: 'Penguin Random House',
    price: 499,
    original_price: 799,
    rating: 4.9,
    reviews_count: 4210,
    stock: 100,
    badge: 'Best Seller',
    image_url: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=800&q=80',
    description: 'An easy and proven way to build good habits and break bad ones using tiny daily changes that compound into remarkable results.',
    specs: JSON.stringify({ Pages: '320', Format: 'Hardcover', Language: 'English', Publisher: 'Random House' })
  },
  {
    name: 'Deep Work: Rules for Focused Success (Paperback)',
    category: 'Books',
    brand: 'Piatkus',
    price: 389,
    original_price: 599,
    rating: 4.7,
    reviews_count: 1840,
    stock: 80,
    badge: 'Top Rated',
    image_url: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=800&q=80',
    description: 'Cal Newport explores why mastering deep, distraction-free concentration is the superpower of the modern economy and how to train for it.',
    specs: JSON.stringify({ Pages: '304', Format: 'Paperback', Language: 'English', Author: 'Cal Newport' })
  },
  {
    name: 'Vitamin C Brightening Face Serum (30ml)',
    category: 'Beauty',
    brand: 'GlowDerma',
    price: 649,
    original_price: 999,
    rating: 4.4,
    reviews_count: 732,
    stock: 45,
    badge: 'Trending',
    image_url: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=800&q=80',
    description: 'Dermatologist-tested 10% Vitamin C serum enriched with hyaluronic acid and ferulic acid to boost radiance and fade dark spots.',
    specs: JSON.stringify({ Volume: '30ml', SkinType: 'All Skin Types', KeyActive: '10% Vitamin C', ParabenFree: 'Yes' })
  },
  {
    name: 'Non-Slip TPE Yoga & Fitness Mat (6mm)',
    category: 'Sports',
    brand: 'FlexFit',
    price: 1299,
    original_price: 1999,
    rating: 4.6,
    reviews_count: 518,
    stock: 34,
    badge: 'Choice',
    image_url: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=800&q=80',
    description: 'High-density eco-friendly TPE yoga mat with alignment lines, dual-sided grip texture, and complimentary carrying strap.',
    specs: JSON.stringify({ Thickness: '6mm', Dimensions: '183 x 61 cm', Material: 'TPE Foam', Strap: 'Included' })
  }
];

async function initDatabase() {
  await run('PRAGMA foreign_keys = ON');

  await run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      phone TEXT DEFAULT '',
      address TEXT DEFAULT '',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await run(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      brand TEXT DEFAULT '',
      price REAL NOT NULL,
      original_price REAL,
      rating REAL DEFAULT 4.5,
      reviews_count INTEGER DEFAULT 0,
      stock INTEGER DEFAULT 10,
      badge TEXT DEFAULT '',
      image_url TEXT NOT NULL,
      description TEXT NOT NULL,
      specs TEXT DEFAULT '{}',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await run(`
    CREATE TABLE IF NOT EXISTS cart_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      quantity INTEGER NOT NULL DEFAULT 1,
      UNIQUE(user_id, product_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
    )
  `);

  await run(`
    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      order_number TEXT UNIQUE NOT NULL,
      subtotal REAL NOT NULL,
      discount REAL DEFAULT 0,
      shipping REAL DEFAULT 0,
      total_amount REAL NOT NULL,
      status TEXT DEFAULT 'Confirmed',
      payment_method TEXT DEFAULT 'COD',
      shipping_name TEXT NOT NULL,
      shipping_phone TEXT NOT NULL,
      shipping_address TEXT NOT NULL,
      shipping_city TEXT NOT NULL,
      shipping_pincode TEXT NOT NULL,
      promo_code TEXT DEFAULT '',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  await run(`
    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      product_name TEXT NOT NULL,
      product_image TEXT,
      price REAL NOT NULL,
      quantity INTEGER NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
      FOREIGN KEY (product_id) REFERENCES products(id)
    )
  `);

  const countRow = await get('SELECT COUNT(*) as count FROM products');
  if (countRow.count === 0) {
    await seedProducts();
  }
}

async function seedProducts() {
  for (const p of sampleProducts) {
    await run(
      `INSERT INTO products (name, category, brand, price, original_price, rating, reviews_count, stock, badge, image_url, description, specs)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        p.name,
        p.category,
        p.brand,
        p.price,
        p.original_price,
        p.rating,
        p.reviews_count,
        p.stock,
        p.badge,
        p.image_url,
        p.description,
        p.specs
      ]
    );
  }
  console.log(`Seeded ${sampleProducts.length} products into database.`);
}

module.exports = { db, run, get, all, initDatabase, seedProducts };
