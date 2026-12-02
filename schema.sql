Set-Content -Path "database\schema.sql" -Value "CREATE TABLE IF NOT EXISTS users (id SERIAL PRIMARY KEY, username VARCHAR(100) UNIQUE NOT NULL, role VARCHAR(50) NOT NULL, department_id INT NOT NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS suppliers (id SERIAL PRIMARY KEY, name VARCHAR(150) NOT NULL, contact_email VARCHAR(150), approval_limit NUMERIC(12, 2) DEFAULT 50000.00);
CREATE TABLE IF NOT EXISTS items (id SERIAL PRIMARY KEY, sku VARCHAR(100) UNIQUE NOT NULL, name VARCHAR(150) NOT NULL, unit VARCHAR(20) NOT NULL, reorder_point INT DEFAULT 10);
CREATE TABLE IF NOT EXISTS warehouses (id SERIAL PRIMARY KEY, name VARCHAR(100) NOT NULL, location VARCHAR(150));
CREATE TABLE IF NOT EXISTS inventory_ledger (id SERIAL PRIMARY KEY, item_id INT REFERENCES items(id), warehouse_id INT REFERENCES warehouses(id), quantity INT NOT NULL, batch_number VARCHAR(100), updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS purchase_orders (id SERIAL PRIMARY KEY, supplier_id INT REFERENCES suppliers(id), status VARCHAR(50) DEFAULT 'draft', total_amount NUMERIC(12, 2) NOT NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS bom (id SERIAL PRIMARY KEY, assembly_item_id INT REFERENCES items(id), component_item_id INT REFERENCES items(id), quantity_required INT NOT NULL);
CREATE TABLE IF NOT EXISTS work_orders (id SERIAL PRIMARY KEY, item_id INT REFERENCES items(id), quantity_to_produce INT NOT NULL, status VARCHAR(50) DEFAULT 'planned');"
```[cite: 8, 12, 13]

### Step 2: Backend Server Create Cheyadam
Terminal lo ee command run chesi `backend` folder lo `server.js` file create chey:
```powershell
Set-Content -Path "backend\server.js" -Value "const express = require('express');
const app = express();
app.use(express.json());
function authorizeRole(requiredRole) {
    return (req, res, next) => {
        const userRole = req.headers['x-user-role'];
        if (!userRole || userRole !== requiredRole) {
            return res.status(403).json({ success: false, error: 'Forbidden: Insufficient permissions' });
        }
        next();
    };
}
let purchaseOrders = [];
let inventory = [{ id: 1, item: 'Raw Steel', qty: 500, warehouse_id: 1 }];
app.get('/api/purchase-orders', (req, res) => {
    res.json({ success: true, data: purchaseOrders });
});
app.post('/api/purchase-orders', authorizeRole('procurement_officer'), (req, res) => {
    const { supplier_id, total_amount } = req.body;
    if (!supplier_id || !total_amount) {
        return res.status(400).json({ success: false, error: 'Invalid payload' });
    }
    const newPO = { id: purchaseOrders.length + 1, supplier_id, total_amount, status: 'draft' };
    purchaseOrders.push(newPO);
    res.status(201).json({ success: true, data: newPO });
});
app.get('/api/inventory', (req, res) => {
    res.json({ success: true, data: inventory });
});
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'healthy', timestamp: new Date().toISOString() });
});
const PORT = process.env.PORT || 5000;
if (process.env.NODE_ENV !== 'test') {
    app.listen(PORT, () => console.log('SupplySphere Backend running on port ' + PORT));
}
module.exports = app;"
```[cite: 12, 18, 20]

Idi run chesi file create ayyaka naku చెప్పు Nethra, migatha files (Python service, tests, docker) kuda create cheseddam!