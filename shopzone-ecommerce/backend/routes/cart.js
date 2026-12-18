const express = require('express');
const { all, get, run } = require('../database');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// All cart routes require authentication
router.use(authMiddleware);

async function getFormattedCart(userId) {
  const items = await all(
    `SELECT c.product_id, c.quantity, p.name, p.brand, p.category, p.price, p.original_price, p.image_url, p.stock
     FROM cart_items c
     JOIN products p ON p.id = c.product_id
     WHERE c.user_id = ?
     ORDER BY c.id DESC`,
    [userId]
  );

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

  return { items, subtotal, totalItems };
}

// GET /api/cart
router.get('/', async (req, res) => {
  try {
    const cart = await getFormattedCart(req.user.id);
    res.json(cart);
  } catch (err) {
    console.error('Get cart error:', err);
    res.status(500).json({ error: 'Failed to load shopping cart.' });
  }
});

// POST /api/cart  { productId, quantity }
router.post('/', async (req, res) => {
  try {
    const productId = Number(req.body.productId);
    const quantity = Math.max(1, Number(req.body.quantity) || 1);

    if (!productId) {
      return res.status(400).json({ error: 'Valid productId is required.' });
    }

    const product = await get('SELECT id, stock FROM products WHERE id = ?', [productId]);
    if (!product) {
      return res.status(404).json({ error: 'Product not found.' });
    }

    const existing = await get(
      'SELECT id, quantity FROM cart_items WHERE user_id = ? AND product_id = ?',
      [req.user.id, productId]
    );

    if (existing) {
      const nextQty = Math.min(product.stock, existing.quantity + quantity);
      await run('UPDATE cart_items SET quantity = ? WHERE id = ?', [nextQty, existing.id]);
    } else {
      const safeQty = Math.min(product.stock, quantity);
      await run('INSERT INTO cart_items (user_id, product_id, quantity) VALUES (?, ?, ?)', [
        req.user.id,
        productId,
        safeQty
      ]);
    }

    const cart = await getFormattedCart(req.user.id);
    res.status(201).json({ message: 'Added to cart.', ...cart });
  } catch (err) {
    console.error('Add to cart error:', err);
    res.status(500).json({ error: 'Failed to update cart.' });
  }
});

// PUT /api/cart/:productId  { quantity }
router.put('/:productId', async (req, res) => {
  try {
    const productId = Number(req.params.productId);
    const quantity = Number(req.body.quantity);

    if (!productId || Number.isNaN(quantity)) {
      return res.status(400).json({ error: 'Valid productId and quantity are required.' });
    }

    if (quantity <= 0) {
      await run('DELETE FROM cart_items WHERE user_id = ? AND product_id = ?', [
        req.user.id,
        productId
      ]);
    } else {
      const product = await get('SELECT stock FROM products WHERE id = ?', [productId]);
      if (!product) {
        return res.status(404).json({ error: 'Product not found.' });
      }
      const safeQty = Math.min(product.stock, quantity);
      await run('UPDATE cart_items SET quantity = ? WHERE user_id = ? AND product_id = ?', [
        safeQty,
        req.user.id,
        productId
      ]);
    }

    const cart = await getFormattedCart(req.user.id);
    res.json(cart);
  } catch (err) {
    console.error('Update cart error:', err);
    res.status(500).json({ error: 'Failed to update cart item.' });
  }
});

// DELETE /api/cart/:productId
router.delete('/:productId', async (req, res) => {
  try {
    const productId = Number(req.params.productId);
    await run('DELETE FROM cart_items WHERE user_id = ? AND product_id = ?', [
      req.user.id,
      productId
    ]);
    const cart = await getFormattedCart(req.user.id);
    res.json({ message: 'Item removed.', ...cart });
  } catch (err) {
    console.error('Remove cart error:', err);
    res.status(500).json({ error: 'Failed to remove item.' });
  }
});

module.exports = router;
