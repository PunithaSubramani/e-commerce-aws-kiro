const express = require('express');
const router = express.Router();
const db = require('../db');

// GET /api/cart — get all cart items with product details
router.get('/', (req, res) => {
  try {
    const items = db.prepare(`
      SELECT cart.id, cart.quantity, cart.added_at,
             products.id as product_id, products.name, products.emoji,
             products.price, products.category
      FROM cart
      JOIN products ON cart.product_id = products.id
      ORDER BY cart.added_at DESC
    `).all();
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/cart — add item to cart (or increment quantity if exists)
router.post('/', (req, res) => {
  try {
    const { product_id, quantity = 1 } = req.body;

    if (!product_id) return res.status(400).json({ error: 'product_id is required' });

    // Check product exists
    const product = db.prepare('SELECT id FROM products WHERE id = ?').get(product_id);
    if (!product) return res.status(404).json({ error: 'Product not found' });

    // Check if already in cart
    const existing = db.prepare('SELECT id, quantity FROM cart WHERE product_id = ?').get(product_id);

    if (existing) {
      db.prepare('UPDATE cart SET quantity = ? WHERE id = ?')
        .run(existing.quantity + quantity, existing.id);
      const updated = db.prepare(`
        SELECT cart.id, cart.quantity, cart.added_at,
               products.id as product_id, products.name, products.emoji,
               products.price, products.category
        FROM cart JOIN products ON cart.product_id = products.id
        WHERE cart.id = ?
      `).get(existing.id);
      return res.json(updated);
    }

    const result = db.prepare('INSERT INTO cart (product_id, quantity) VALUES (?, ?)').run(product_id, quantity);
    const newItem = db.prepare(`
      SELECT cart.id, cart.quantity, cart.added_at,
             products.id as product_id, products.name, products.emoji,
             products.price, products.category
      FROM cart JOIN products ON cart.product_id = products.id
      WHERE cart.id = ?
    `).get(result.lastInsertRowid);

    res.status(201).json(newItem);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/cart/:id — update quantity
router.put('/:id', (req, res) => {
  try {
    const { quantity } = req.body;
    if (!quantity || quantity < 1) return res.status(400).json({ error: 'quantity must be >= 1' });

    const item = db.prepare('SELECT id FROM cart WHERE id = ?').get(req.params.id);
    if (!item) return res.status(404).json({ error: 'Cart item not found' });

    db.prepare('UPDATE cart SET quantity = ? WHERE id = ?').run(quantity, req.params.id);

    const updated = db.prepare(`
      SELECT cart.id, cart.quantity, cart.added_at,
             products.id as product_id, products.name, products.emoji,
             products.price, products.category
      FROM cart JOIN products ON cart.product_id = products.id
      WHERE cart.id = ?
    `).get(req.params.id);

    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/cart/:id — remove item from cart
router.delete('/:id', (req, res) => {
  try {
    const item = db.prepare('SELECT id FROM cart WHERE id = ?').get(req.params.id);
    if (!item) return res.status(404).json({ error: 'Cart item not found' });

    db.prepare('DELETE FROM cart WHERE id = ?').run(req.params.id);
    res.json({ message: 'Item removed from cart' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/cart — clear entire cart
router.delete('/', (req, res) => {
  try {
    db.prepare('DELETE FROM cart').run();
    res.json({ message: 'Cart cleared' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
