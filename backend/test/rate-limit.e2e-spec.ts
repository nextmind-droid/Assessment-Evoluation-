import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { configureApp } from './../src/app.setup.js';

const LOGIN_URL = '/api/v1/auth/login';
const ME_URL = '/api/v1/auth/me';

describe('Login rate limit (e2e)', () => {
  let app: INestApplication<App>;
  let previousLimit: string | undefined;

  beforeAll(async () => {
    previousLimit = process.env.LOGIN_RATE_LIMIT;
    process.env.LOGIN_RATE_LIMIT = '5';

    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    configureApp(app);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
    if (previousLimit === undefined) {
      delete process.env.LOGIN_RATE_LIMIT;
    } else {
      process.env.LOGIN_RATE_LIMIT = previousLimit;
    }
  });

  it('returns 429 after 5 login attempts in a minute', async () => {
    const attempt = () =>
      request(app.getHttpServer()).post(LOGIN_URL).send({
        email: 'student@example.com',
        password: 'wrong-password-123',
        role: 'student',
      });

    for (let i = 0; i < 5; i++) {
      const response = await attempt();
      expect(response.status).toBe(401);
    }

    const blocked = await attempt();
    expect(blocked.status).toBe(429);
  });

  it('does not limit the /me route', async () => {
    for (let i = 0; i < 8; i++) {
      const response = await request(app.getHttpServer()).get(ME_URL);
      expect(response.status).toBe(401);
    }
  });
});