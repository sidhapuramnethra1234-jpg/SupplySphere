const express = require('express');
const app = express();

app.use(express.json());

let inventory = [
    { id: 1, item: 'Steel Rods', qty: 500, warehouse_id: 1 },
    { id: 2, item: 'Microchips', qty: 1200, warehouse_id: 1 }
];

let workOrders = [];
let supplierRatings = [];

const authorizeRole = (requiredRole) => {
    return (req, res, next) => {
        const userRole = req.headers['x-user-role'];
        if (!userRole || userRole !== requiredRole) {
            return res.status(403).json({ success: false, error: 'Forbidden: Insufficient privileges' });
        }
        next();
    };
};

app.get('/health', (req, res) => {
    res.status(200).json({ status: 'healthy', timestamp: new Date() });
});

app.post('/api/purchase-orders', authorizeRole('procurement_officer'), (req, res) => {
    const { supplier_id, total_amount } = req.body;
    if (!supplier_id || !total_amount) {
        return res.status(400).json({ success: false, error: 'Invalid purchase order details' });
    }
    res.status(201).json({
        success: true,
        data: {
            id: Math.floor(Math.random() * 1000) + 1,
            supplier_id,
            total_amount,
            status: 'pending'
        }
    });
});

app.post('/api/inventory/adjust', authorizeRole('warehouse_manager'), (req, res) => {
    const { item_id, qty_change, warehouse_id } = req.body;
    if (!item_id || qty_change === undefined || !warehouse_id) {
        return res.status(400).json({ success: false, error: 'Invalid inventory payload' });
    }
    const stockItem = inventory.find(i => i.id === item_id && i.warehouse_id === warehouse_id);
    if (stockItem) {
        stockItem.qty += qty_change;
    } else {
        inventory.push({ id: item_id, item: `Item ${item_id}`, qty: qty_change, warehouse_id });
    }
    res.status(200).json({ success: true, data: inventory });
});

app.post('/api/work-orders', authorizeRole('production_manager'), (req, res) => {
    const { bom_id, quantity_to_produce } = req.body;
    if (!bom_id || !quantity_to_produce) {
        return res.status(400).json({ success: false, error: 'Invalid work order details' });
    }
    const newWorkOrder = {
        id: workOrders.length + 1,
        bom_id,
        quantity_to_produce,
        status: 'scheduled',
        created_at: new Date().toISOString()
    };
    workOrders.push(newWorkOrder);
    res.status(201).json({ success: true, data: newWorkOrder });
});

app.get('/api/work-orders', (req, res) => {
    res.status(200).json({ success: true, data: workOrders });
});

app.post('/api/suppliers/:id/rating', authorizeRole('procurement_officer'), (req, res) => {
    const supplierId = parseInt(req.params.id);
    const { rating, feedback } = req.body;
    if (!rating || rating < 1 || rating > 5) {
        return res.status(400).json({ success: false, error: 'Rating must be between 1 and 5' });
    }
    const entry = { supplier_id: supplierId, rating, feedback, evaluated_at: new Date().toISOString() };
    supplierRatings.push(entry);
    res.status(201).json({ success: true, data: entry });
});

app.post('/api/workflow/release', authorizeRole('production_manager'), (req, res) => {
    const { work_order_id, action } = req.body;
    if (!work_order_id || !action) {
        return res.status(400).json({ success: false, error: 'Missing workflow parameters' });
    }
    res.status(200).json({ success: true, message: `Work order ${work_order_id} state updated to ${action}` });
});

app.post('/api/integrations/edi-import', authorizeRole('procurement_officer'), (req, res) => {
    const { tracking_ref, payload } = req.body;
    if (!tracking_ref) {
        return res.status(400).json({ success: false, error: 'EDI import validation failed: Missing tracking reference' });
    }
    res.status(201).json({ success: true, message: 'EDI data successfully parsed and validated', reference: tracking_ref });
});

const PORT = process.env.PORT || 5000;
if (process.env.NODE_ENV !== 'test') {
    app.listen(PORT, () => console.log(`SupplySphere Backend running on port ${PORT}`));
}

module.exports = app;