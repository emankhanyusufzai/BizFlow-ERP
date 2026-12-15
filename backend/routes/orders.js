const express = require('express');
const db = require('../db');
const auth = require('../middleware/auth');

const router = express.Router();
router.use(auth);

// Get all orders with customer name
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT o.id, o.customer_id, c.name AS customer_name, o.status, o.total, o.created_at FROM orders o LEFT JOIN customers c ON c.id = o.customer_id ORDER BY o.id DESC'
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create order
router.post('/', async (req, res) => {
  try {
    const { customer_id, total } = req.body;
    if (!customer_id) {
      return res.status(400).json({ message: 'Please select a customer' });
    }
    const [result] = await db.query(
      'INSERT INTO orders (customer_id, total) VALUES (?, ?)',
      [customer_id, Number(total) || 0]
    );
    res.status(201).json({ id: result.insertId, message: 'Order created' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Change order status (pending or completed)
router.put('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    if (!['pending', 'completed'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    const [result] = await db.query(
      'UPDATE orders SET status = ? WHERE id = ?',
      [status, req.params.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Order not found' });
    }
    res.json({ message: 'Status updated' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete order (admin only)
router.delete('/:id', async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only admin can delete orders' });
    }
    const [result] = await db.query('DELETE FROM orders WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Order not found' });
    }
    res.json({ message: 'Order deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;