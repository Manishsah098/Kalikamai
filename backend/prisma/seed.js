require('dotenv').config();
const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');
const { ROLES, PERMISSIONS, ROLE_PERMISSION_MATRIX } = require('../src/config/constants');
const { slugify } = require('../src/utils/slug');

const prisma = new PrismaClient();

const ROLE_META = [
  { name: ROLES.SUPER_ADMIN, label: 'Super Administrator', description: 'Full unrestricted access to all system modules and RBAC settings.', isSystem: true },
  { name: ROLES.ADMIN, label: 'Administrator', description: 'Manages content, team, vacancies, inquiries, and admin users.', isSystem: true },
  { name: ROLES.EDITOR, label: 'Content Editor', description: 'Creates, edits, and publishes posts, news, impact stories, and projects.', isSystem: true },
  { name: ROLES.HR_MANAGER, label: 'HR & Volunteer Coordinator', description: 'Manages team roster, vacancies, job applications, volunteers, and inquiries.', isSystem: true },
  { name: ROLES.VIEWER, label: 'Read-Only Viewer', description: 'Read-only access to dashboard metrics and records.', isSystem: true },
];

const DEFAULT_CATEGORIES = [
  { name: 'Youth & Education', description: 'Scholarships, literacy, leadership, and capacity building.', color: '#0EA5E9' },
  { name: 'Health & Child Protection', description: 'Medical camps, cancer awareness, anti-drug initiatives, and child welfare.', color: '#10B981' },
  { name: 'Women Rights & Social Justice', description: 'Anti-dowry campaigns, legal awareness, and gender equality programs.', color: '#E11D48' },
  { name: 'Environment & Climate', description: 'Tree plantation drives, sanitation, and sustainability actions.', color: '#22C55E' },
  { name: 'Cultural Heritage', description: 'Preserving Madhesi and Mithila folk art, festivals, and identity.', color: '#FCA311' },
  { name: 'Humanitarian Relief', description: 'Disaster relief, food security, and community crisis response.', color: '#8B5CF6' },
];

const DEFAULT_DEPARTMENTS = [
  { name: 'Executive Board', description: 'Core leadership and governance committee.', displayOrder: 0 },
  { name: 'Education & Youth Programs', description: 'Education, training, and youth leadership initiatives.', displayOrder: 1 },
  { name: 'Health & Welfare', description: 'Public health, child protection, and medical outreach.', displayOrder: 2 },
  { name: 'Legal & Advocacy', description: 'Legal literacy, gender justice, and anti-dowry campaigns.', displayOrder: 3 },
  { name: 'Environment & Relief', description: 'Tree plantation, sanitation, and emergency response.', displayOrder: 4 },
  { name: 'Culture & Outreach', description: 'Folk heritage preservation and community communications.', displayOrder: 5 },
];

async function seedPermissionsAndRoles() {
  console.log('Seeding permissions...');
  const permMap = {};
  for (const key of Object.values(PERMISSIONS)) {
    const [moduleName, action] = key.split(':');
    const label = `${action.charAt(0).toUpperCase() + action.slice(1)} ${moduleName}`;
    const perm = await prisma.permission.upsert({
      where: { key },
      update: { label, module: moduleName },
      create: { key, label, module: moduleName },
    });
    permMap[key] = perm;
  }

  console.log('Seeding roles and role-permission mappings...');
  const roleMap = {};
  for (const meta of ROLE_META) {
    const role = await prisma.role.upsert({
      where: { name: meta.name },
      update: { label: meta.label, description: meta.description, isSystem: meta.isSystem },
      create: meta,
    });
    roleMap[meta.name] = role;

    const assignedKeys = ROLE_PERMISSION_MATRIX[meta.name] || [];
    for (const permKey of assignedKeys) {
      const perm = permMap[permKey];
      if (!perm) continue;
      await prisma.rolePermission.upsert({
        where: { roleId_permissionId: { roleId: role.id, permissionId: perm.id } },
        update: {},
        create: { roleId: role.id, permissionId: perm.id },
      });
    }
  }
  return roleMap;
}

async function seedTaxonomy() {
  console.log('Seeding categories and departments...');
  for (const cat of DEFAULT_CATEGORIES) {
    const slug = slugify(cat.name);
    await prisma.category.upsert({
      where: { slug },
      update: { description: cat.description, color: cat.color },
      create: { ...cat, slug },
    });
  }

  for (const dept of DEFAULT_DEPARTMENTS) {
    const slug = slugify(dept.name);
    await prisma.department.upsert({
      where: { slug },
      update: { description: dept.description, displayOrder: dept.displayOrder },
      create: { ...dept, slug },
    });
  }

  await prisma.setting.upsert({
    where: { key: 'organization_name' },
    update: {},
    create: { key: 'organization_name', value: 'Kalikamai Youth Society' },
  });
}

async function provisionInitialAdmin(roleMap) {
  const email = process.env.INITIAL_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.INITIAL_ADMIN_PASSWORD;
  const fullName = process.env.INITIAL_ADMIN_NAME?.trim() || 'System Administrator';

  if (!email || !password) {
    console.log(
      'NOTE: INITIAL_ADMIN_EMAIL and INITIAL_ADMIN_PASSWORD are not set. Skipping initial admin provisioning (no hardcoded defaults used).'
    );
    return;
  }

  if (password.length < 8) {
    throw new Error('INITIAL_ADMIN_PASSWORD must be at least 8 characters long.');
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    console.log(`Initial admin account (${email}) already exists.`);
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);
  await prisma.user.create({
    data: {
      email,
      fullName,
      passwordHash,
      roleId: roleMap[ROLES.SUPER_ADMIN].id,
      isActive: true,
    },
  });
  console.log(`Provisioned SUPER_ADMIN account: ${email}`);
}

async function main() {
  const roleMap = await seedPermissionsAndRoles();
  await seedTaxonomy();
  await provisionInitialAdmin(roleMap);
  console.log('Database seed complete.');
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
