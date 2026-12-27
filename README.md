# BizFlow-ERP

BizFlow: Web-Based Manufacturing & Distribution ERP Management System.
Subject: Advanced Computer Programming.

## Group Members
- Eman Khan (668)
- Tayyaba Abid (613)
- Maira Shahzad (703)

## About
BizFlow is a web-based ERP application for manufacturing and distribution businesses. It manages inventory, customers, orders, production and reports from one platform, with secure login and Admin/Staff roles.

## Tech Stack
- Frontend: React (Vite), Bootstrap, React Router, Axios.
- Backend: Node.js, Express.
- Database: MySQL (XAMPP).
- Security: bcryptjs password hashing, JWT login tokens.

## Completed Modules
- Authentication: register, login, Admin/Staff roles, protected pages.
- Dashboard: live cards (products, low stock, pending orders, customers).
- Inventory: add, edit, search, delete, low-stock badge.
- Customers: add, edit, search, delete.
- Orders: create orders, pending/completed status.
- Production: production orders; completing one adds stock to the product.
- Reports: inventory, orders and production summary.

## Planned Features
Credit ledger (udhaar), WhatsApp integration, AI assistant, smart stock forecast, invoice PDF, Urdu/English interface, multi-business support and subscription plans.

## How to Run
1. Start MySQL in XAMPP.
2. Create the database: run database/schema.sql (optional demo data: database/seed.sql).
3. Create backend/.env:
   PORT=5000
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=
   DB_NAME=bizflow
   JWT_SECRET=your_secret_key
4. Backend: cd backend, npm install, node server.js
5. Frontend: cd frontend, npm install, npm run dev
6. Open http://localhost:5173 and register. The first user becomes Admin.

## Branches
- main: final code
- feature-tayyaba: Inventory module.
- feature-maira: Customers and Orders modules.
- feature-production, feature-reports: Production and Reports modules.