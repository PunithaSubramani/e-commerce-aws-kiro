const express = require('express');
const router = express.Router();
const db = require('../db');

// GET /api/products — list all products
router.get('/', (req, res) => {
  try {
    const products = db.prepare('SELECT * FROM products ORDER BY id').all();
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/products/:id — single product with reviews
router.get('/:id', (req, res) => {
  try {
    const product = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
    if (!product) return res.status(404).json({ error: 'Product not found' });

    const reviews = db
      .prepare('SELECT * FROM reviews WHERE product_id = ? ORDER BY date DESC')
      .all(req.params.id);

    res.json({ ...product, reviews });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
