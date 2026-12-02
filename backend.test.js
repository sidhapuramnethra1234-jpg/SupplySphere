const request = require('supertest');
const app = require('../backend/server');

describe('SupplySphere Backend API Tests', () => {
    test('GET /health should return healthy status', async () => {
        const res = await request(app).get('/health');
        expect(res.statusCode).toEqual(200);
        expect(res.body.status).toEqual('healthy');
    });

    test('POST /api/purchase-orders should fail without procurement role (403)', async () => {
        const res = await request(app)
            .post('/api/purchase-orders')
            .send({ supplier_id: 1, total_amount: 15000 });
        expect(res.statusCode).toEqual(403);
    });

    test('POST /api/purchase-orders should succeed with correct role', async () => {
        const res = await request(app)
            .post('/api/purchase-orders')
            .set('x-user-role', 'procurement_officer')
            .send({ supplier_id: 1, total_amount: 15000 });
        expect(res.statusCode).toEqual(201);
        expect(res.body.success).toEqual(true);
    });
});