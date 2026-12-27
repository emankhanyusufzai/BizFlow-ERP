const express = require('express');
const db = require('../db');
const auth = require('../middleware/auth');

const router = express.Router();
router.use(auth);

const STATUSES = ['pending', 'in_progress', 'completed'];

// Get all production orders (with product name)
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT pr.*, p.name AS product_name
       FROM production pr
       LEFT JOIN products p ON pr.product_id = p.id
       ORDER BY pr.id DESC`
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create production order
router.post('/', async (req, res) => {
  try {
    const { product_id, quantity, notes } = req.body;
    const qty = Number(quantity);
    if (!product_id) {
      return res.status(400).json({ message: 'Please select a product' });
    }
    if (!qty || qty <= 0) {
      return res.status(400).json({ message: 'Quantity must be greater than 0' });
    }
    const [product] = await db.query('SELECT id FROM products WHERE id = ?', [product_id]);
    if (product.length === 0) {
      return res.status(400).json({ message: 'Product not found' });
    }
    const [result] = await db.query(
      'INSERT INTO production (product_id, quantity, notes) VALUES (?, ?, ?)',
      [product_id, qty, notes || null]
    );
    res.status(201).json({ id: result.insertId, message: 'Production order created' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Change status. Completed adds the quantity to product stock.
router.put('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    if (!STATUSES.includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    const [rows] = await db.query('SELECT * FROM production WHERE id = ?', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Production order not found' });
    }
    const order = rows[0];
    if (order.status === status) {
      return res.json({ message: 'Status unchanged' });
    }
    await db.query('UPDATE production SET status = ? WHERE id = ?', [status, order.id]);

    if (status === 'completed') {
      await db.query('UPDATE products SET quantity = quantity + ? WHERE id = ?', [order.quantity, order.product_id]);
    } else if (order.status === 'completed') {
      await db.query('UPDATE products SET quantity = GREATEST(quantity - ?, 0) WHERE id = ?', [order.quantity, order.product_id]);
    }
    res.json({ message: 'Status updated' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete (admin only)
router.delete('/:id', async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only admin can delete production orders' });
    }
    const [result] = await db.query('DELETE FROM production WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Production order not found' });
    }
    res.json({ message: 'Production order deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;