# ShopZone — Full-Stack E-Commerce Web Application

An Amazon-inspired e-commerce website built with **HTML, CSS, JavaScript** on the frontend and **Node.js, Express.js, and SQLite** on the backend.

## Features
- **Amazon-Inspired Storefront**: Responsive navbar, live search bar, category quick-links, hero banner, deal cards, and clean product grid.
- **Product Details Page**: High-resolution image preview, pricing with discount badge, star ratings, stock status, specifications, quantity selector, and related products.
- **Shopping Cart**: Add/remove items, update quantities, persistent database-backed cart for logged-in users (with `localStorage` fallback for guests), and promo code support (`SAVE10`).
- **User Registration & Login**: Secure password hashing with `bcryptjs` and JWT-based authentication.
- **Order Processing**: Checkout flow with shipping address, payment method selection (COD / UPI / Card demo), automatic order creation in SQLite, stock validation, and order history page.
- **SQLite Database**: Automatic table creation and sample product seeding on first run.

## Project Structure
```text
shopzone-ecommerce/
├── backend/
│   ├── server.js            # Express app entry point & static file server
│   ├── database.js          # SQLite connection, schema & initial seed
│   ├── seed.js              # Standalone database seed script
│   ├── middleware/
│   │   └── auth.js          # JWT verification middleware
│   └── routes/
│       ├── auth.js          # Register, login & current user API
│       ├── products.js      # Product listing, search, filter & details API
│       ├── cart.js          # Shopping cart CRUD API
│       └── orders.js        # Order placement & history API
├── frontend/
│   ├── index.html           # Storefront homepage
│   ├── product.html         # Product details page
│   ├── cart.html            # Shopping cart page
│   ├── checkout.html        # Checkout & order placement
│   ├── orders.html          # Order history & status
│   ├── auth.html            # Login & registration page
│   ├── css/
│   │   └── style.css        # Responsive Amazon-inspired styling
│   └── js/
│       ├── api.js           # Shared API helper, auth state & cart badge
│       ├── home.js          # Homepage product grid, filters & search
│       ├── product.js       # Product details & add-to-cart
│       ├── cart.js          # Cart management & promo code logic
│       ├── checkout.js      # Checkout form & order submission
│       ├── orders.js        # Order history rendering
│       └── auth.js          # Login & signup form handling
├── .env.example             # Sample environment variables
├── .gitignore               # Git ignored files
├── package.json             # Dependencies and npm scripts
└── README.md                # Documentation
```

## Quick Start (Local Setup)

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **(Optional) Configure environment variables**
   Copy `.env.example` to `.env` and update `JWT_SECRET`.

3. **Start the server**
   ```bash
   npm start
   ```
   The SQLite database (`backend/shopzone.db`) is created and seeded automatically with 16 sample products on startup.

4. **Open in browser**
   Visit [http://localhost:5000](http://localhost:5000)

## Demo Coupon Code
Use **`SAVE10`** in the shopping cart or checkout to get 10% off your order.

## API Endpoints

| Method | Endpoint | Description | Auth |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | Register a new user | Public |
| POST | `/api/auth/login` | Login and get JWT token | Public |
| GET | `/api/auth/me` | Get logged-in user profile | Bearer JWT |
| GET | `/api/products` | List products (`search`, `category`, `sort`) | Public |
| GET | `/api/products/categories` | List product categories | Public |
| GET | `/api/products/:id` | Get single product details | Public |
| GET | `/api/cart` | Get current user's cart items | Bearer JWT |
| POST | `/api/cart` | Add/update product in cart | Bearer JWT |
| PUT | `/api/cart/:productId` | Update item quantity | Bearer JWT |
| DELETE | `/api/cart/:productId` | Remove item from cart | Bearer JWT |
| POST | `/api/orders` | Place a new order | Bearer JWT |
| GET | `/api/orders` | Get user's order history | Bearer JWT |
| GET | `/api/orders/:id` | Get single order details | Bearer JWT |

## Tech Stack
- **Frontend**: HTML5, CSS3, Vanilla JavaScript (Fetch API)
- **Backend**: Node.js, Express.js
- **Database**: SQLite (`sqlite3`)
- **Security**: `bcryptjs`, `jsonwebtoken`
