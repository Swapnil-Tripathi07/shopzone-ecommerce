const express = require('express');
const { all, get, run } = require('../database');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

router.use(authMiddleware);

function generateOrderNumber() {
  const rand = Math.floor(100000 + Math.random() * 900000);
  return `SZ-${Date.now().toString().slice(-6)}-${rand}`;
}

// POST /api/orders
router.post('/', async (req, res) => {
  try {
    const {
      shipping_name,
      shipping_phone,
      shipping_address,
      shipping_city,
      shipping_pincode,
      payment_method = 'COD',
      promo_code = ''
    } = req.body;

    if (!shipping_name || !shipping_phone || !shipping_address || !shipping_city || !shipping_pincode) {
      return res.status(400).json({ error: 'Please complete all shipping address fields.' });
    }

    const cartItems = await all(
      `SELECT c.product_id, c.quantity, p.name, p.price, p.image_url, p.stock
       FROM cart_items c
       JOIN products p ON p.id = c.product_id
       WHERE c.user_id = ?`,
      [req.user.id]
    );

    if (cartItems.length === 0) {
      return res.status(400).json({ error: 'Your shopping cart is empty.' });
    }

    for (const item of cartItems) {
      if (item.quantity > item.stock) {
        return res.status(400).json({
          error: `Only ${item.stock} unit(s) available for "${item.name}".`
        });
      }
    }

    const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const normalizedPromo = promo_code.trim().toUpperCase();
    const discount = normalizedPromo === 'SAVE10' ? Math.round(subtotal * 0.1) : 0;
    const shipping = subtotal >= 999 ? 0 : 49;
    const totalAmount = Math.max(0, subtotal - discount + shipping);
    const orderNumber = generateOrderNumber();

    const orderResult = await run(
      `INSERT INTO orders (
        user_id, order_number, subtotal, discount, shipping, total_amount, status,
        payment_method, shipping_name, shipping_phone, shipping_address, shipping_city, shipping_pincode, promo_code
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        orderNumber,
        subtotal,
        discount,
        shipping,
        totalAmount,
        'Confirmed',
        payment_method,
        shipping_name.trim(),
        shipping_phone.trim(),
        shipping_address.trim(),
        shipping_city.trim(),
        shipping_pincode.trim(),
        normalizedPromo
      ]
    );

    for (const item of cartItems) {
      await run(
        `INSERT INTO order_items (order_id, product_id, product_name, product_image, price, quantity)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [orderResult.id, item.product_id, item.name, item.image_url, item.price, item.quantity]
      );
      await run('UPDATE products SET stock = MAX(0, stock - ?) WHERE id = ?', [
        item.quantity,
        item.product_id
      ]);
    }

    // Clear user's cart after order placement
    await run('DELETE FROM cart_items WHERE user_id = ?', [req.user.id]);

    const order = await get('SELECT * FROM orders WHERE id = ?', [orderResult.id]);
    const items = await all('SELECT * FROM order_items WHERE order_id = ?', [orderResult.id]);

    res.status(201).json({
      message: 'Order placed successfully!',
      order: { ...order, items }
    });
  } catch (err) {
    console.error('Create order error:', err);
    res.status(500).json({ error: 'Failed to place order. Please try again.' });
  }
});

// GET /api/orders
router.get('/', async (req, res) => {
  try {
    const orders = await all(
      'SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC',
      [req.user.id]
    );

    const enriched = [];
    for (const order of orders) {
      const items = await all('SELECT * FROM order_items WHERE order_id = ?', [order.id]);
      enriched.push({ ...order, items });
    }

    res.json({ orders: enriched });
  } catch (err) {
    console.error('List orders error:', err);
    res.status(500).json({ error: 'Failed to load orders.' });
  }
});

// GET /api/orders/:id
router.get('/:id', async (req, res) => {
  try {
    const order = await get(
      'SELECT * FROM orders WHERE id = ? AND user_id = ?',
      [req.params.id, req.user.id]
    );
    if (!order) {
      return res.status(404).json({ error: 'Order not found.' });
    }
    const items = await all('SELECT * FROM order_items WHERE order_id = ?', [order.id]);
    res.json({ order: { ...order, items } });
  } catch (err) {
    console.error('Order detail error:', err);
    res.status(500).json({ error: 'Failed to fetch order details.' });
  }
});

module.exports = router;
