const express = require('express');
const db = require('../db');
const auth = require('../middleware/auth');

const router = express.Router();
router.use(auth);

// Get all products
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM products ORDER BY id DESC');
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Add product
router.post('/', async (req, res) => {
  try {
    const { name, category, quantity, price, low_stock_limit } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Product name is required' });
    }
    const [result] = await db.query(
      'INSERT INTO products (name, category, quantity, price, low_stock_limit) VALUES (?, ?, ?, ?, ?)',
      [name.trim(), category || null, Number(quantity) || 0, Number(price) || 0, Number(low_stock_limit) || 10]
    );
    res.status(201).json({ id: result.insertId, message: 'Product added' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update product
router.put('/:id', async (req, res) => {
  try {
    const { name, category, quantity, price, low_stock_limit } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Product name is required' });
    }
    const [result] = await db.query(
      'UPDATE products SET name = ?, category = ?, quantity = ?, price = ?, low_stock_limit = ? WHERE id = ?',
      [name.trim(), category || null, Number(quantity) || 0, Number(price) || 0, Number(low_stock_limit) || 10, req.params.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.json({ message: 'Product updated' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete product (admin only)
router.delete('/:id', async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only admin can delete products' });
    }
    const [result] = await db.query('DELETE FROM products WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.json({ message: 'Product deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;