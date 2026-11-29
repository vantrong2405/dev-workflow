import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { createTestApp, resetDatabase } from '../support/app.js';

describe('Orders API (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createTestApp();
  });

  beforeEach(() => resetDatabase(app));

  afterAll(() => app.close());

  it('GET /api/v1/orders starts empty', async () => {
    const { body } = await request(app.getHttpServer()).get('/api/v1/orders').expect(200);
    expect(body).toEqual({ data: [], meta: { page: 1, limit: 20, total: 0, totalPages: 1 } });
  });

  it('POST /api/v1/orders creates "Đơn hàng 1", then "Đơn hàng 2" (POC)', async () => {
    const first = await request(app.getHttpServer()).post('/api/v1/orders').send({ recipient: 'Ignored' }).expect(201);
    expect(first.headers.location).toBe(`/api/v1/orders/${first.body.id}`);
    expect(first.body).toMatchObject({ name: 'Đơn hàng 1', status: 'pending' });

    const second = await request(app.getHttpServer()).post('/api/v1/orders').send({ recipient: 'Ignored' }).expect(201);
    expect(second.body.name).toBe('Đơn hàng 2');

    const list = await request(app.getHttpServer()).get('/api/v1/orders').expect(200);
    expect(list.body.meta.total).toBe(2);
    expect(list.body.data[0].name).toBe('Đơn hàng 2'); // newest first
  });

  it('GET /api/v1/orders/:id returns the row, or 404 as problem+json', async () => {
    const { body: created } = await request(app.getHttpServer()).post('/api/v1/orders').send({ recipient: 'x' });
    await request(app.getHttpServer()).get(`/api/v1/orders/${created.id}`).expect(200);

    const missing = await request(app.getHttpServer()).get('/api/v1/orders/9999').expect(404);
    expect(missing.headers['content-type']).toContain('application/problem+json');
    expect(missing.body).toMatchObject({ status: 404, title: 'Not Found' });
  });

  it('answers 400 for a non-numeric id and 422 with field errors for a bad body', async () => {
    await request(app.getHttpServer()).get('/api/v1/orders/abc').expect(400);

    const invalid = await request(app.getHttpServer()).post('/api/v1/orders').send({}).expect(422);
    expect(invalid.body.errors).toEqual(expect.arrayContaining([expect.objectContaining({ field: 'recipient' })]));
  });
});
