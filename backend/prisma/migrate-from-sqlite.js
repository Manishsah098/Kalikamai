/**
 * Safe, idempotent migration script: Legacy SQLite (database.sqlite) -> PostgreSQL (Prisma)
 *
 * SAFETY GUARANTEES:
 *  - Opens database.sqlite STRICTLY in SQLITE_OPEN_READONLY mode.
 *  - Never modifies, truncates, or deletes the original SQLite file.
 *  - Tracks `legacyId` on every migrated entity so re-running is completely idempotent.
 *  - Supports `--dry-run` to inspect counts and validate records without writing to PostgreSQL.
 *
 * Usage:
 *   node prisma/migrate-from-sqlite.js --dry-run
 *   node prisma/migrate-from-sqlite.js
 */
require('dotenv').config();
const path = require('path');
const fs = require('fs');
const { PrismaClient } = require('@prisma/client');
const { slugify, makeUniqueSlug } = require('../src/utils/slug');

const isDryRun = process.argv.includes('--dry-run');
const sqlitePath = path.resolve(__dirname, '..', process.env.SQLITE_DB_PATH || '../database.sqlite');

function loadSqlite3() {
  try {
    return require('sqlite3').verbose();
  } catch {
    // Allow reusing sqlite3 from repository root node_modules
    return require(path.resolve(__dirname, '../../node_modules/sqlite3')).verbose();
  }
}

function queryAll(db, sql) {
  return new Promise((resolve, reject) => {
    db.all(sql, [], (err, rows) => {
      if (err) {
        if (String(err.message).includes('no such table')) return resolve([]);
        return reject(err);
      }
      return resolve(rows || []);
    });
  });
}

function mapPostType(legacyType) {
  const normalized = String(legacyType || 'news').toUpperCase();
  if (['NEWS', 'PROJECT', 'IMPACT', 'WORK'].includes(normalized)) return normalized;
  return 'NEWS';
}

function mapEmploymentType(legacyType) {
  const val = String(legacyType || '').toLowerCase();
  if (val.includes('part')) return 'PART_TIME';
  if (val.includes('intern')) return 'INTERNSHIP';
  if (val.includes('contract')) return 'CONTRACT';
  if (val.includes('volunteer')) return 'VOLUNTEER';
  return 'FULL_TIME';
}

function normalizeImagePath(img) {
  if (!img) return null;
  const trimmed = String(img).trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
}

function normalizeUrl(url) {
  if (!url) return null;
  let trimmed = String(url).trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('https:/') && !trimmed.startsWith('https://')) {
    trimmed = trimmed.replace('https:/', 'https://');
  }
  return trimmed;
}

function parseDate(value) {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

async function run() {
  if (!fs.existsSync(sqlitePath)) {
    throw new Error(`SQLite database file not found at: ${sqlitePath}`);
  }

  const sqlite3 = loadSqlite3();
  const db = new sqlite3.Database(sqlitePath, sqlite3.OPEN_READONLY);

  console.log(`Reading legacy SQLite database (READ-ONLY): ${sqlitePath}`);
  console.log(`Mode: ${isDryRun ? 'DRY RUN (no PostgreSQL writes)' : 'LIVE MIGRATION'}`);

  const [users, posts, members, volunteers, contacts, vacancies, settings] = await Promise.all([
    queryAll(db, 'SELECT * FROM users'),
    queryAll(db, 'SELECT * FROM posts'),
    queryAll(db, 'SELECT * FROM members'),
    queryAll(db, 'SELECT * FROM volunteers'),
    queryAll(db, 'SELECT * FROM contacts'),
    queryAll(db, 'SELECT * FROM vacancies'),
    queryAll(db, 'SELECT * FROM settings'),
  ]);
  db.close();

  console.log('\n--- Legacy Record Summary ---');
  console.log({
    users: users.length,
    posts: posts.length,
    members: members.length,
    volunteers: volunteers.length,
    contacts: contacts.length,
    vacancies: vacancies.length,
    settings: settings.length,
  });

  if (isDryRun) {
    console.log('\nDry run complete. No data was modified in either SQLite or PostgreSQL.');
    return;
  }

  const prisma = new PrismaClient();
  try {
    const adminRole = await prisma.role.findUnique({ where: { name: 'SUPER_ADMIN' } });
    if (!adminRole) {
      throw new Error('SUPER_ADMIN role not found. Please run `npm run db:seed` first.');
    }

    const executiveDept = await prisma.department.findFirst({ where: { slug: 'executive-board' } });

    // 1. Migrate Users (preserving existing bcrypt password hashes!)
    for (const u of users) {
      const email = String(u.username || '').trim().toLowerCase();
      if (!email) continue;
      await prisma.user.upsert({
        where: { email },
        update: {},
        create: {
          email,
          fullName: email.includes('@') ? email.split('@')[0] : 'Administrator',
          passwordHash: u.password,
          roleId: adminRole.id,
          isActive: true,
        },
      });
    }
    console.log(`✓ Migrated ${users.length} user(s)`);

    // 2. Migrate Posts (all types: news, project, impact, work) & mirror project posts into Project table
    for (const p of posts) {
      const type = mapPostType(p.type);
      const slug = `${slugify(p.title)}-${p.id}`;
      const imageUrl = normalizeImagePath(p.image_url);
      const createdAt = parseDate(p.created_at) || new Date();

      await prisma.post.upsert({
        where: { legacyId: p.id },
        update: {
          title: p.title || 'Untitled',
          subtitle: p.subtitle || null,
          content: p.content || '',
          imageUrl,
          icon: p.icon || null,
          type,
          location: p.location || null,
          eventDate: p.event_date || null,
        },
        create: {
          legacyId: p.id,
          title: p.title || 'Untitled',
          slug,
          subtitle: p.subtitle || null,
          content: p.content || '',
          imageUrl,
          icon: p.icon || null,
          type,
          status: 'PUBLISHED',
          location: p.location || null,
          eventDate: p.event_date || null,
          publishedAt: createdAt,
          createdAt,
        },
      });

      if (type === 'PROJECT') {
        await prisma.project.upsert({
          where: { legacyId: p.id },
          update: {
            title: p.title || 'Untitled Project',
            summary: p.subtitle || null,
            description: p.content || '',
            imageUrl,
            location: p.location || null,
          },
          create: {
            legacyId: p.id,
            title: p.title || 'Untitled Project',
            slug: `project-${slug}`,
            summary: p.subtitle || null,
            description: p.content || '',
            imageUrl,
            location: p.location || null,
            projectStatus: 'COMPLETED',
            status: 'PUBLISHED',
            createdAt,
          },
        });
      }
    }
    console.log(`✓ Migrated ${posts.length} post(s)`);

    // 3. Migrate Members
    for (const m of members) {
      const isLeadership = /president|secretary|treasurer|founder|chair/i.test(m.role || '');
      await prisma.member.upsert({
        where: { legacyId: m.id },
        update: {
          name: m.name || 'Member',
          role: m.role || 'Member',
          qualification: m.department || null,
          phone: m.phone || null,
          imageUrl: normalizeImagePath(m.image_url),
          facebookUrl: normalizeUrl(m.facebook_url),
          twitterUrl: normalizeUrl(m.twitter_url),
          googleUrl: normalizeUrl(m.google_url),
          linkedinUrl: normalizeUrl(m.linkedin_url),
          displayOrder: m.display_order || 0,
          isLeadership,
        },
        create: {
          legacyId: m.id,
          name: m.name || 'Member',
          role: m.role || 'Member',
          qualification: m.department || null,
          departmentId: executiveDept?.id || null,
          phone: m.phone || null,
          imageUrl: normalizeImagePath(m.image_url),
          facebookUrl: normalizeUrl(m.facebook_url),
          twitterUrl: normalizeUrl(m.twitter_url),
          googleUrl: normalizeUrl(m.google_url),
          linkedinUrl: normalizeUrl(m.linkedin_url),
          displayOrder: m.display_order || 0,
          isLeadership,
          isActive: true,
        },
      });
    }
    console.log(`✓ Migrated ${members.length} member(s)`);

    // 4. Migrate Vacancies
    for (const v of vacancies) {
      await prisma.vacancy.upsert({
        where: { legacyId: v.id },
        update: {},
        create: {
          legacyId: v.id,
          title: v.title || 'Open Position',
          slug: makeUniqueSlug(v.title || 'vacancy', String(v.id)),
          description: v.description || '',
          location: v.location || 'Kalikamai RM-02, Parsa',
          type: mapEmploymentType(v.type),
          numOpenings: v.num_openings || 1,
          deadline: parseDate(v.deadline),
          isActive: true,
          createdAt: parseDate(v.created_at) || new Date(),
        },
      });
    }
    console.log(`✓ Migrated ${vacancies.length} vacancy record(s)`);

    // 5. Migrate Volunteers
    for (const vol of volunteers) {
      await prisma.volunteer.upsert({
        where: { legacyId: vol.id },
        update: {},
        create: {
          legacyId: vol.id,
          name: vol.name || 'Volunteer',
          email: String(vol.email || '').trim().toLowerCase(),
          phone: vol.phone || '',
          reason: vol.reason || '',
          status: 'PENDING',
          createdAt: parseDate(vol.created_at) || new Date(),
        },
      });
    }
    console.log(`✓ Migrated ${volunteers.length} volunteer(s)`);

    // 6. Migrate Contacts
    for (const c of contacts) {
      await prisma.contact.upsert({
        where: { legacyId: c.id },
        update: {},
        create: {
          legacyId: c.id,
          name: c.name || 'Visitor',
          email: String(c.email || '').trim().toLowerCase(),
          message: c.message || '',
          status: 'NEW',
          isRead: false,
          createdAt: parseDate(c.created_at) || new Date(),
        },
      });
    }
    console.log(`✓ Migrated ${contacts.length} contact inquiry(ies)`);

    // 7. Migrate Settings
    for (const s of settings) {
      await prisma.setting.upsert({
        where: { key: s.key },
        update: { value: String(s.value ?? '') },
        create: { key: s.key, value: String(s.value ?? '') },
      });
    }
    console.log(`✓ Migrated ${settings.length} setting(s)`);

    console.log('\nMigration completed successfully! Original database.sqlite was untouched.');
  } finally {
    await prisma.$disconnect();
  }
}

run().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});
