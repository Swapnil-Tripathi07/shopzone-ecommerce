const express = require('express');
const { all, get } = require('../database');

const router = express.Router();

// GET /api/products/categories
router.get('/categories', async (req, res) => {
  try {
    const rows = await all('SELECT DISTINCT category FROM products ORDER BY category ASC');
    res.json({ categories: rows.map((r) => r.category) });
  } catch (err) {
    console.error('Categories error:', err);
    res.status(500).json({ error: 'Failed to fetch categories.' });
  }
});

// GET /api/products?search=&category=&sort=
router.get('/', async (req, res) => {
  try {
    const { search = '', category = '', sort = 'featured' } = req.query;
    const conditions = [];
    const params = [];

    if (search.trim()) {
      conditions.push('(LOWER(name) LIKE ? OR LOWER(description) LIKE ? OR LOWER(brand) LIKE ? OR LOWER(category) LIKE ?)');
      const term = `%${search.trim().toLowerCase()}%`;
      params.push(term, term, term, term);
    }

    if (category.trim() && category.trim().toLowerCase() !== 'all') {
      conditions.push('LOWER(category) = ?');
      params.push(category.trim().toLowerCase());
    }

    let orderBy = 'ORDER BY id ASC';
    if (sort === 'price_asc') orderBy = 'ORDER BY price ASC';
    else if (sort === 'price_desc') orderBy = 'ORDER BY price DESC';
    else if (sort === 'rating') orderBy = 'ORDER BY rating DESC, reviews_count DESC';

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const products = await all(`SELECT * FROM products ${whereClause} ${orderBy}`, params);

    res.json({
      count: products.length,
      products: products.map((p) => ({ ...p, specs: safeParseJSON(p.specs) }))
    });
  } catch (err) {
    console.error('Products list error:', err);
    res.status(500).json({ error: 'Failed to fetch products.' });
  }
});

// GET /api/products/:id
router.get('/:id', async (req, res) => {
  try {
    const product = await get('SELECT * FROM products WHERE id = ?', [req.params.id]);
    if (!product) {
      return res.status(404).json({ error: 'Product not found.' });
    }

    const related = await all(
      'SELECT * FROM products WHERE category = ? AND id != ? LIMIT 4',
      [product.category, product.id]
    );

    res.json({
      product: { ...product, specs: safeParseJSON(product.specs) },
      related: related.map((p) => ({ ...p, specs: safeParseJSON(p.specs) }))
    });
  } catch (err) {
    console.error('Product detail error:', err);
    res.status(500).json({ error: 'Failed to fetch product details.' });
  }
});

function safeParseJSON(value) {
  try {
    return JSON.parse(value || '{}');
  } catch {
    return {};
  }
}

module.exports = router;
