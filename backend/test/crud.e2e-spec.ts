import { PasswordHasher } from '@nestjs/authentication';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { randomBytes } from 'node:crypto';
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import request from 'supertest';

describe('Visit Flow CRUD (e2e)', () => {
  const previousDatabaseUrl = process.env.DATABASE_URL;
  const previousJwtSecret = process.env.JWT_SECRET;
  const credentials = {
    email: 'tester@example.test',
    password: 'visit-flow-test-password',
  };
  let directory: string;
  let app: INestApplication | undefined;
  let prisma: typeof import('../lib/prisma').prisma | undefined;
  let publicApi: ReturnType<typeof request>;
  let api: ReturnType<typeof request.agent>;

  const entity = {
    name: 'Kantor Melati',
    type: 'Instansi',
    segment: 'B2G',
    region: 'Bandung',
  };

  beforeAll(async () => {
    directory = mkdtempSync(join(tmpdir(), 'visit-flow-crud-'));
    const databasePath = join(directory, 'test.db');
    const database = new DatabaseSync(databasePath);
    try {
      const migrations = resolve('prisma/migrations');
      const entries = readdirSync(migrations, { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .map((entry) => entry.name)
        .sort();
      for (const name of entries) {
        database.exec(
          readFileSync(join(migrations, name, 'migration.sql'), 'utf8'),
        );
      }
    } finally {
      database.close();
    }
    process.env.DATABASE_URL = `file:${databasePath}`;
    process.env.JWT_SECRET = randomBytes(32).toString('hex');

    ({ prisma } = await import('../lib/prisma.js'));
    await prisma.user.create({
      data: {
        email: credentials.email,
        passwordHash: await new PasswordHasher().hash(credentials.password),
      },
    });
    const { AppModule } = await import('../src/app.module.js');
    const module = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = module.createNestApplication();
    await app.init();
    publicApi = request(app.getHttpServer());
    const { body } = await publicApi
      .post('/api/auth/login')
      .send(credentials)
      .expect(200)
      .expect('Cache-Control', 'no-store');
    expect(body).toEqual({
      accessToken: expect.any(String),
      expiresIn: 900,
      tokenType: 'Bearer',
    });
    api = request.agent(app.getHttpServer());
    api.set('Authorization', `Bearer ${body.accessToken}`);
  });

  afterAll(async () => {
    try {
      await app?.close();
      await prisma?.$disconnect();
    } finally {
      if (previousDatabaseUrl === undefined) {
        delete process.env.DATABASE_URL;
      } else {
        process.env.DATABASE_URL = previousDatabaseUrl;
      }
      if (previousJwtSecret === undefined) {
        delete process.env.JWT_SECRET;
      } else {
        process.env.JWT_SECRET = previousJwtSecret;
      }
      if (directory) {
        rmSync(directory, { recursive: true, force: true });
      }
    }
  });

  it('requires a valid Bearer access token for the CRUD routes', async () => {
    await publicApi.get('/api/entities').expect(401);
    await publicApi.get('/activities').expect(401);
    await publicApi
      .get('/api/activities')
      .set('Authorization', 'Bearer invalid-token')
      .expect(401);
    await publicApi
      .post('/api/auth/login')
      .send({ ...credentials, password: 'wrong-password' })
      .expect(401);
    await publicApi
      .post('/api/auth/login')
      .send({ ...credentials, email: 'missing@example.test' })
      .expect(401);
    await api.get('/api/entities').expect(200);
  });

  it('lets an authenticated user provision another account without returning the hash', async () => {
    const account = { ...credentials, email: 'new-user@example.test' };
    await publicApi.post('/api/auth/register').send(account).expect(401);
    const { body } = await api
      .post('/api/auth/register')
      .send(account)
      .expect(201);
    expect(body).toMatchObject({ email: account.email });
    expect(body).not.toHaveProperty('passwordHash');
    await api.post('/api/auth/register').send(account).expect(409);
    await api
      .get(`/users/${body.id}`)
      .expect(200)
      .expect(({ body: profile }) => {
        expect(profile).not.toHaveProperty('passwordHash');
      });
    await publicApi.post('/api/auth/login').send(account).expect(200);
  });

  it('creates, reads, updates and deletes entities using string IDs', async () => {
    const { body: saved } = await api
      .post('/api/entities')
      .send(entity)
      .expect(201);
    await api.post('/api/entities').send(entity).expect(409);
    await api
      .post('/api/entities')
      .send({ ...entity, type: 'Yayasan' })
      .expect(201);

    const url = `/api/entities/${saved.id}`;
    await api
      .get(url)
      .expect(200)
      .expect(({ body }) => {
        expect(body).toMatchObject({ ...entity, isMaster: true });
      });
    await api.patch(url).send({}).expect(400);
    await api
      .patch(url)
      .send({ region: 'Cimahi' })
      .expect(200)
      .expect(({ body }) => {
        expect(body).toMatchObject({ name: entity.name, region: 'Cimahi' });
      });
    await api.delete(url).expect(200);
    await api.get(url).expect(404);
    await api.delete(url).expect(404);
  });

  it('combines activity filters and includes both ends of the date range', async () => {
    const { body: saved } = await api
      .post('/api/entities')
      .send({ ...entity, name: 'Klinik Kenanga' })
      .expect(201);
    const activity = { entity_id: saved.id, segment: 'B2G' };
    const { body: first } = await api
      .post('/api/activities')
      .send({ ...activity, visit_date: '2026-03-01' })
      .expect(201);
    expect(first.status).toBe('NOT_VISITED');

    const url = `/api/activities/${first.id}`;
    await api.patch(url).send({ status: 'VISITED' }).expect(200);
    await api.patch(url).send({ entity_id: 'missing' }).expect(404);
    await api
      .get(url)
      .expect(200)
      .expect(({ body }) => {
        expect(body).toMatchObject({ status: 'VISITED', entityId: saved.id });
      });

    for (const visit_date of ['2026-03-31', '2026-04-01']) {
      await api
        .post('/api/activities')
        .send({ ...activity, visit_date, status: 'VISITED' })
        .expect(201);
    }
    await api
      .post('/api/activities')
      .send({
        ...activity,
        visit_date: '2026-03-10',
        segment: 'B2B',
        status: 'VISITED',
      })
      .expect(201);
    await api
      .post('/api/activities')
      .send({ ...activity, visit_date: '2026-03-20' })
      .expect(201);

    await api
      .get('/api/activities')
      .query({
        segment: 'B2G',
        status: 'VISITED',
        from: '2026-03-01',
        to: '2026-03-31',
        search: 'kenanga',
      })
      .expect(200)
      .expect(({ body }) => {
        expect(
          body.map((item: { visitDate: string }) => item.visitDate),
        ).toEqual(['2026-03-01T00:00:00.000Z', '2026-03-31T00:00:00.000Z']);
      });
    await api
      .get('/api/activities')
      .query({ from: '2026-04-01', to: '2026-03-31' })
      .expect(400);
    await api.delete(url).expect(200);
    await api.get(url).expect(404);
  });

  it('falls back to unique historical entities only if no master entity matches', async () => {
    const { body: historical } = await api
      .post('/api/entities')
      .send({ ...entity, name: 'Mawar Lama', segment: 'B2B', is_master: false })
      .expect(201);
    for (const visit_date of ['2026-03-01', '2026-03-02']) {
      await api
        .post('/api/activities')
        .send({
          entity_id: historical.id,
          segment: 'B2B',
          visit_date,
          status: 'VISITED',
        })
        .expect(201);
    }

    const query = { segment: 'B2B', search: 'mawar' };
    await api
      .get('/api/entities')
      .query(query)
      .expect(200)
      .expect([historical]);

    const { body: master } = await api
      .post('/api/entities')
      .send({ ...entity, name: 'Mawar Baru', segment: 'B2B' })
      .expect(201);
    await api.get('/api/entities').query(query).expect(200).expect([master]);
    await api.delete(`/api/entities/${historical.id}`).expect(200);
    await api
      .get('/api/activities')
      .query({ search: 'Mawar Lama' })
      .expect(200)
      .expect([]);
  });
});
