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

  it('supports search filtering and regional matching for Delhi and food/missing-person emergencies', async () => {
    const searchRes = await request(app).get('/api/resources').query({ search: 'NDMA' });
    expect(searchRes.status).toBe(200);
    expect(searchRes.body.resources.some((r: { serviceName: string }) => r.serviceName.includes('NDMA'))).toBe(true);

    const regionalRes = await request(app)
      .get('/api/resources')
      .query({ emergencyCategory: 'Flood', location: 'Delhi NCR' });
    expect(regionalRes.status).toBe(200);
    expect(regionalRes.body.resources[0].contactNumber).toBe('112');

    const missingRes = await request(app)
      .get('/api/resources')
      .query({ emergencyCategory: 'Missing Person' });
    expect(missingRes.status).toBe(200);
    expect(missingRes.body.resources.some((r: { contactNumber: string }) => r.contactNumber === '1098')).toBe(true);

    const searchHighwayRes = await request(app).get('/api/resources').query({ search: 'highway' });
    expect(searchHighwayRes.status).toBe(200);
    expect(searchHighwayRes.body.resources.some((r: { contactNumber: string }) => r.contactNumber === '1033')).toBe(true);

    const foodRes = await request(app).get('/api/resources').query({ emergencyCategory: 'Food Shortage' });
    expect(foodRes.status).toBe(200);
    expect(foodRes.body.resources.some((r: { contactNumber: string }) => r.contactNumber === '011-26701700')).toBe(true);

    const floodNoLocRes = await request(app).get('/api/resources').query({ emergencyCategory: 'Flood' });
    expect(floodNoLocRes.status).toBe(200);
    expect(floodNoLocRes.body.resources[0].contactNumber).toBe('112');

    const safetyRes = await request(app).get('/api/resources').query({ emergencyCategory: 'Public Safety', search: 'Women' });
    expect(safetyRes.status).toBe(200);
    expect(safetyRes.body.resources.length).toBeGreaterThanOrEqual(1);
  });
});
