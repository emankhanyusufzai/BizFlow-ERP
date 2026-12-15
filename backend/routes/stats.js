const express = require('express');
const db = require('../db');
const auth = require('../middleware/auth');

const router = express.Router();
router.use(auth);

router.get('/', async (req, res) => {
  try {
    const [[p]] = await db.query('SELECT COUNT(*) AS total FROM products');
    const [[l]] = await db.query('SELECT COUNT(*) AS total FROM products WHERE quantity <= low_stock_limit');
    const [[o]] = await db.query("SELECT COUNT(*) AS total FROM orders WHERE status = 'pending'");
    const [[c]] = await db.query('SELECT COUNT(*) AS total FROM customers');
    res.json({
      products: p.total,
      lowStock: l.total,
      pendingOrders: o.total,
      customers: c.total
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;