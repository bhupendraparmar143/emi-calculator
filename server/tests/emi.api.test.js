import { describe, expect, it } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';

describe('Loan EMI Calculator REST API', () => {
  describe('GET /api/health', () => {
    it('returns health status 200', async () => {
      const response = await request(app).get('/api/health');

      expect(response.status).toBe(200);
      expect(response.body).toEqual({
        success: true,
        message: 'Loan EMI Calculator API is running',
      });
    });
  });

  describe('POST /api/emi/calculate', () => {
    it('calculates EMI for valid standard loan payload', async () => {
      const response = await request(app).post('/api/emi/calculate').send({
        loanAmount: 1000000,
        interestRate: 8.5,
        tenure: 5,
      });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('EMI calculated successfully');
      expect(response.body.data).toEqual({
        loanAmount: 1000000,
        interestRate: 8.5,
        tenure: 5,
        totalMonths: 60,
        monthlyEmi: 20516.53,
        totalInterest: 230991.88,
        totalPayment: 1230991.88,
      });
    });

    it('calculates EMI for 0% interest rate', async () => {
      const response = await request(app).post('/api/emi/calculate').send({
        loanAmount: 120000,
        interestRate: 0,
        tenure: 1,
      });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toEqual({
        loanAmount: 120000,
        interestRate: 0,
        tenure: 1,
        totalMonths: 12,
        monthlyEmi: 10000,
        totalInterest: 0,
        totalPayment: 120000,
      });
    });

    it('rejects negative and zero loan amounts with 400', async () => {
      for (const loanAmount of [-5000, 0]) {
        const response = await request(app).post('/api/emi/calculate').send({
          loanAmount,
          interestRate: 8.5,
          tenure: 5,
        });

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe('Validation failed');
        expect(response.body.errors.some((e) => e.field === 'loanAmount')).toBe(true);
      }
    });

    it('rejects interest rates outside 0–100% with 400', async () => {
      for (const interestRate of [-2.5, 100.5]) {
        const response = await request(app).post('/api/emi/calculate').send({
          loanAmount: 1000000,
          interestRate,
          tenure: 5,
        });

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
        expect(response.body.errors.some((e) => e.field === 'interestRate')).toBe(true);
      }
    });

    it('rejects zero tenure and tenure above 50 years with 400', async () => {
      for (const tenure of [0, -1, 51]) {
        const response = await request(app).post('/api/emi/calculate').send({
          loanAmount: 1000000,
          interestRate: 8.5,
          tenure,
        });

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
        expect(response.body.errors.some((e) => e.field === 'tenure')).toBe(true);
      }
    });

    it('rejects missing required properties with 400', async () => {
      const response = await request(app).post('/api/emi/calculate').send({
        loanAmount: 1000000,
      });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.errors.map((e) => e.field)).toEqual(
        expect.arrayContaining(['interestRate', 'tenure']),
      );
    });

    it('rejects non-numeric strings and null values instead of coercing to zero', async () => {
      const response = await request(app).post('/api/emi/calculate').send({
        loanAmount: '1000000',
        interestRate: '',
        tenure: null,
      });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.errors.length).toBe(3);
    });

    it('returns 400 for malformed JSON payload', async () => {
      const response = await request(app)
        .post('/api/emi/calculate')
        .set('Content-Type', 'application/json')
        .send('{"loanAmount": 1000000,');

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Invalid JSON payload');
    });
  });

  describe('Unknown Routes', () => {
    it('returns 404 for unknown API endpoint', async () => {
      const response = await request(app).get('/api/unknown-route');

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Route not found');
    });
  });
});
