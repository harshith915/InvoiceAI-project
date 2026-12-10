-- Conceptual SQL JOIN example for the course submission.
-- Current running app uses MongoDB/Mongoose; this is a separate SQL learning example.
CREATE TABLE suppliers (
  supplier_id INTEGER PRIMARY KEY,
  supplier_name VARCHAR(120) NOT NULL
);
CREATE TABLE purchase_invoices (
  invoice_id INTEGER PRIMARY KEY,
  supplier_id INTEGER REFERENCES suppliers(supplier_id),
  invoice_number VARCHAR(80),
  invoice_total DECIMAL(12,2)
);
-- INNER JOIN: only matching supplier/invoice rows.
SELECT s.supplier_name, i.invoice_number, i.invoice_total
FROM suppliers AS s
INNER JOIN purchase_invoices AS i ON s.supplier_id = i.supplier_id;
-- LEFT JOIN: all suppliers, including those without invoices.
SELECT s.supplier_name, i.invoice_number, i.invoice_total
FROM suppliers AS s
LEFT JOIN purchase_invoices AS i ON s.supplier_id = i.supplier_id;
