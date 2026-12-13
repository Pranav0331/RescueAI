import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../app.js';

describe('GET /api/resources', () => {
  const app = createApp();

  it('returns curated verified India emergency resources including 112 with official source URLs', async () => {
    const response = await request(app).get('/api/resources');

    expect(response.status).toBe(200);
    expect(response.body.source).toBe('curated-verified-india-directory');
    expect(response.body.count).toBeGreaterThanOrEqual(8);

    const erss112 = response.body.resources.find(
      (item: { contactNumber: string }) => item.contactNumber === '112',
    );
    expect(erss112).toBeDefined();
    expect(erss112.officialWebsite).toBe('https://112.gov.in/');
    expect(erss112.sourceUrl).toBe('https://www.mha.gov.in/');
    expect(erss112.verificationDate).toBe('2026-12-13');
  });

  it('filters by category and prioritizes highway helpline 1033 for highway locations', async () => {
    const catRes = await request(app)
      .get('/api/resources')
      .query({ category: 'Women & Child Assistance' });

    expect(catRes.status).toBe(200);
    expect(catRes.body.resources.every((r: { category: string }) => r.category === 'Women & Child Assistance')).toBe(true);

    const roadRes = await request(app)
      .get('/api/resources')
      .query({ emergencyCategory: 'Road Accident', location: 'NH-48 Highway' });

    expect(roadRes.status).toBe(200);
    expect(roadRes.body.resources[0].contactNumber).toBe('112');
    expect(roadRes.body.resources[1].contactNumber).toBe('1033');
  });

  it('rejects invalid category query values with 400 VALIDATION_ERROR', async () => {
    const response = await request(app)
      .get('/api/resources')
      .query({ category: 'NonExistentCategory' });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });
});
