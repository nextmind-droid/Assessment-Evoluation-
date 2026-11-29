import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { configureApp } from './../src/app.setup.js';

const LOGIN_URL = '/api/v1/auth/login';
const ME_URL = '/api/v1/auth/me';
// Fake value from vitest.config.e2e.ts, used for the demo accounts in tests.
const DEMO_PASSWORD = 'e2e-demo-password';

describe('GET /api/v1/auth/me (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    configureApp(app);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  async function loginAndGetToken(role: string): Promise<string> {
    const response = await request(app.getHttpServer())
      .post(LOGIN_URL)
      .send({
        email: `${role}@example.com`,
        password: DEMO_PASSWORD,
        role,
      });
    return (response.body as { accessToken: string }).accessToken;
  }

  it.each(['student', 'faculty', 'admin'])(
    'returns the %s profile for a valid token',
    async (role) => {
      const token = await loginAndGetToken(role);

      const response = await request(app.getHttpServer())
        .get(ME_URL)
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body).toEqual({
        name: expect.any(String),
        email: `${role}@example.com`,
        role,
      });
      expect(response.body).not.toHaveProperty('passwordHash');
    },
  );

  it('returns 401 when there is no Authorization header', async () => {
    const response = await request(app.getHttpServer()).get(ME_URL);
    expect(response.status).toBe(401);
  });

  it('returns 401 for a bad token', async () => {
    const response = await request(app.getHttpServer())
      .get(ME_URL)
      .set('Authorization', 'Bearer not-a-real-token');
    expect(response.status).toBe(401);
  });

  it('returns 401 when the header is not Bearer', async () => {
    const token = await loginAndGetToken('student');
    const response = await request(app.getHttpServer())
      .get(ME_URL)
      .set('Authorization', `Basic ${token}`);
    expect(response.status).toBe(401);
  });
});