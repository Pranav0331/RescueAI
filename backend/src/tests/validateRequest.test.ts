import express from 'express';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { errorHandler } from '../middleware/errorHandler.js';
import { validateRequest } from '../middleware/validateRequest.js';

describe('validateRequest middleware', () => {
  const testApp = express();
  testApp.use(express.json());

  testApp.post(
    '/items/:id',
    validateRequest({
      params: z.object({ id: z.string().regex(/^\d+$/, 'id must be numeric') }),
      body: z.object({ message: z.string().min(3, 'message must be at least 3 characters') }),
    }),
    (req, res) => {
      res.status(200).json({ id: req.params.id, message: req.body.message });
    },
  );

  testApp.use(errorHandler);

  it('passes valid requests through to the route handler', async () => {
    const response = await request(testApp)
      .post('/items/42')
      .send({ message: 'Emergency alert test' });

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ id: '42', message: 'Emergency alert test' });
  });

  it('returns 400 VALIDATION_ERROR with structured details when invalid', async () => {
    const response = await request(testApp)
      .post('/items/abc')
      .send({ message: 'hi' });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
    expect(response.body.error.details).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ field: 'params.id' }),
        expect.objectContaining({ field: 'body.message' }),
      ]),
    );
  });
});
