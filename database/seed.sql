USE bizflow;

INSERT INTO products (name, category, quantity, price, low_stock_limit) VALUES
('Cement Bag', 'Raw Material', 120, 850.00, 20),
('Steel Rod', 'Raw Material', 8, 1200.00, 15),
('Paint Bucket', 'Finished Goods', 45, 2500.00, 10),
('Bricks (1000)', 'Raw Material', 5, 18000.00, 10);

INSERT INTO customers (name, phone, address) VALUES
('Ali Traders', '03001234567', 'Lahore'),
('Khan Hardware', '03111234567', 'Faisalabad'),
('Noor Builders', '03211234567', 'Multan');

INSERT INTO orders (customer_id, status, total) VALUES
((SELECT id FROM customers WHERE name = 'Ali Traders' LIMIT 1), 'completed', 42500.00),
((SELECT id FROM customers WHERE name = 'Khan Hardware' LIMIT 1), 'completed', 18000.00),
((SELECT id FROM customers WHERE name = 'Noor Builders' LIMIT 1), 'pending', 25000.00),
((SELECT id FROM customers WHERE name = 'Ali Traders' LIMIT 1), 'pending', 9600.00);

INSERT INTO production (product_id, quantity, status, notes) VALUES
((SELECT id FROM products WHERE name = 'Paint Bucket' LIMIT 1), 30, 'completed', 'Batch 1'),
((SELECT id FROM products WHERE name = 'Cement Bag' LIMIT 1), 50, 'in_progress', 'Batch 2'),
((SELECT id FROM products WHERE name = 'Steel Rod' LIMIT 1), 40, 'pending', 'Waiting for raw material');