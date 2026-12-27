const express = require('express');
const db = require('../db');
const auth = require('../middleware/auth');

const router = express.Router();
router.use(auth);

router.get('/', async (req, res) => {
  try {
    // Inventory report
    const [[inv]] = await db.query(
      'SELECT COUNT(*) AS totalProducts, COALESCE(SUM(quantity * price), 0) AS stockValue FROM products'
    );
    const [lowStock] = await db.query(
      'SELECT id, name, category, quantity, low_stock_limit FROM products WHERE quantity <= low_stock_limit ORDER BY quantity ASC'
    );

    // Orders report
    const [[ord]] = await db.query(
      `SELECT COUNT(*) AS total,
              COALESCE(SUM(status = 'pending'), 0) AS pending,
              COALESCE(SUM(status = 'completed'), 0) AS completed,
              COALESCE(SUM(CASE WHEN status = 'completed' THEN total ELSE 0 END), 0) AS sales
       FROM orders`
    );
    const [recent] = await db.query(
      `SELECT o.id, c.name AS customer_name, o.status, o.total, o.created_at
       FROM orders o
       LEFT JOIN customers c ON o.customer_id = c.id
       ORDER BY o.id DESC
       LIMIT 10`
    );

    // Production report
    const [prod] = await db.query(
      'SELECT status, COUNT(*) AS count, COALESCE(SUM(quantity), 0) AS qty FROM production GROUP BY status'
    );
    const production = {
      pending: { count: 0, qty: 0 },
      in_progress: { count: 0, qty: 0 },
      completed: { count: 0, qty: 0 },
    };
    prod.forEach((r) => {
      production[r.status] = { count: Number(r.count), qty: Number(r.qty) };
    });

    res.json({
      inventory: {
        totalProducts: Number(inv.totalProducts),
        stockValue: Number(inv.stockValue),
        lowStock,
      },
      orders: {
        total: Number(ord.total),
        pending: Number(ord.pending),
        completed: Number(ord.completed),
        sales: Number(ord.sales),
        recent,
      },
      production,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;