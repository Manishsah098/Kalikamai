const request = require('supertest');
process.env.NODE_ENV = 'test';

const app = require('../src/app');
const { sanitizeRichHtml, sanitizePlainText } = require('../src/utils/sanitize');
const { toCsv, escapeCsvField } = require('../src/utils/csv');
const { slugify } = require('../src/utils/slug');
const { parsePagination, buildPaginationMeta } = require('../src/utils/pagination');
const { generateOpaqueToken, hashToken, safeCompare } = require('../src/utils/token');

describe('Kalikamai Youth Society Backend API', () => {
  describe('Health & Error Handling', () => {
    it('GET /health returns 200 ok status', async () => {
      const res = await request(app).get('/health');
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.status).toBe('ok');
      expect(res.body.service).toBe('kalikamai-youth-society-api');
    });

    it('GET /api/v1/health returns versioned health info', async () => {
      const res = await request(app).get('/api/v1/health');
      expect(res.status).toBe(200);
      expect(res.body.version).toBe('2.0.0');
    });

    it('GET /api/v1/nonexistent returns 404 JSON error', async () => {
      const res = await request(app).get('/api/v1/nonexistent-route');
      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe('NOT_FOUND');
    });

    it('GET /api/v1/auth/csrf issues CSRF token cookie', async () => {
      const res = await request(app).get('/api/v1/auth/csrf');
      expect(res.status).toBe(200);
      expect(res.body.data.csrfToken).toBeTruthy();
      expect(res.headers['set-cookie']).toBeDefined();
    });
  });

  describe('Authentication & Authorization Guards', () => {
    it('GET /api/v1/auth/me rejects unauthenticated access with 401', async () => {
      const res = await request(app).get('/api/v1/auth/me');
      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('POST /api/v1/posts rejects unauthenticated creation with 401', async () => {
      const res = await request(app).post('/api/v1/posts').send({
        title: 'Unauthorized Post',
        content: 'This should be blocked by auth middleware.',
      });
      expect(res.status).toBe(401);
    });

    it('GET /api/v1/admin/dashboard/stats rejects unauthenticated access', async () => {
      const res = await request(app).get('/api/v1/admin/dashboard/stats');
      expect(res.status).toBe(401);
    });

    it('GET /api/v1/volunteers rejects unauthenticated listing', async () => {
      const res = await request(app).get('/api/v1/volunteers');
      expect(res.status).toBe(401);
    });

    it('GET /api/v1/contacts rejects unauthenticated listing', async () => {
      const res = await request(app).get('/api/v1/contacts');
      expect(res.status).toBe(401);
    });

    it('GET /api/v1/users rejects unauthenticated access', async () => {
      const res = await request(app).get('/api/v1/users');
      expect(res.status).toBe(401);
    });

    it('POST /api/v1/media/upload rejects unauthenticated uploads', async () => {
      const res = await request(app).post('/api/v1/media/upload');
      expect(res.status).toBe(401);
    });
  });

  describe('Zod Request Validation', () => {
    it('POST /api/v1/auth/login rejects invalid email format with 400', async () => {
      const res = await request(app).post('/api/v1/auth/login').send({
        email: 'not-an-email',
        password: 'password123',
      });
      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('BAD_REQUEST');
    });

    it('POST /api/v1/volunteers rejects missing required fields with 400', async () => {
      const res = await request(app).post('/api/v1/volunteers').send({
        name: 'A',
        email: 'bad',
      });
      expect(res.status).toBe(400);
      expect(res.body.error.details.length).toBeGreaterThan(0);
    });

    it('POST /api/v1/contacts rejects short message with 400', async () => {
      const res = await request(app).post('/api/v1/contacts').send({
        name: 'Test Visitor',
        email: 'test@example.com',
        message: 'Hi',
      });
      expect(res.status).toBe(400);
    });

    it('POST /api/v1/applications rejects missing vacancyId with 400', async () => {
      const res = await request(app).post('/api/v1/applications').send({
        fullName: 'Applicant',
        email: 'app@example.com',
        phone: '9800000000',
      });
      expect(res.status).toBe(400);
    });
  });

  describe('Security & Utility Helpers', () => {
    it('sanitizes dangerous HTML scripts while keeping safe markup', () => {
      const dirty = '<p>Hello <strong>World</strong></p><script>alert(1)</script><img src=x onerror=alert(2)>';
      const clean = sanitizeRichHtml(dirty);
      expect(clean).toContain('<strong>World</strong>');
      expect(clean).not.toContain('<script>');
      expect(clean).not.toContain('onerror');
    });

    it('strips HTML tags from plain text inputs', () => {
      expect(sanitizePlainText('<b>Name</b>')).toBe('Name');
    });

    it('prevents CSV formula injection', () => {
      expect(escapeCsvField('=SUM(A1:A5)')).toBe("'=SUM(A1:A5)");
      const csv = toCsv([{ name: 'Aakash', note: 'Hi, "team"' }], [
        { label: 'Name', key: 'name' },
        { label: 'Note', key: 'note' },
      ]);
      expect(csv).toContain('Name,Note');
      expect(csv).toContain('"Hi, ""team"""');
    });

    it('slugifies titles and handles unicode safely', () => {
      expect(slugify('Anti-Dowry Campaign 2026!')).toBe('anti-dowry-campaign-2026');
      expect(slugify('दहेज बहिष्कार')).toMatch(/^item-/);
    });

    it('parses pagination bounds and builds metadata', () => {
      const p = parsePagination({ page: '-5', limit: '999' });
      expect(p.page).toBe(1);
      expect(p.limit).toBe(100);
      const meta = buildPaginationMeta({ page: 2, limit: 10, total: 25 });
      expect(meta.totalPages).toBe(3);
      expect(meta.hasNextPage).toBe(true);
      expect(meta.hasPrevPage).toBe(true);
    });

    it('hashes and securely compares opaque tokens', () => {
      const tok = generateOpaqueToken(16);
      expect(tok.length).toBe(32);
      expect(hashToken(tok)).toHaveLength(64);
      expect(safeCompare('abc', 'abc')).toBe(true);
      expect(safeCompare('abc', 'abd')).toBe(false);
    });
  });
});
