const bcrypt = require('bcryptjs');
const prisma = require('../../config/prisma');
const env = require('../../config/env');
const ApiError = require('../../utils/ApiError');
const { generateOpaqueToken, hashToken } = require('../../utils/token');
const { formatSafeUser } = require('../../middleware/auth');

const userWithPermissionsInclude = {
  role: {
    include: {
      permissions: {
        include: { permission: true },
      },
    },
  },
};

const login = async ({ email, password, userAgent, ipAddress }) => {
  const user = await prisma.user.findUnique({
    where: { email: email.toLowerCase() },
    include: userWithPermissionsInclude,
  });

  if (!user || !user.isActive) {
    throw ApiError.unauthorized('Invalid email or password');
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    throw ApiError.unauthorized('Invalid email or password');
  }

  const rawToken = generateOpaqueToken(32);
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + env.sessionTtlHours * 60 * 60 * 1000);

  await prisma.$transaction([
    prisma.session.create({
      data: {
        tokenHash,
        userId: user.id,
        userAgent: userAgent?.slice(0, 255) || null,
        ipAddress: ipAddress || null,
        expiresAt,
      },
    }),
    prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    }),
  ]);

  return {
    sessionToken: rawToken,
    expiresAt,
    user: formatSafeUser(user),
  };
};

const logout = async (rawToken) => {
  if (!rawToken) return;
  const tokenHash = hashToken(rawToken);
  await prisma.session.deleteMany({ where: { tokenHash } });
};

const changePassword = async ({ userId, currentPassword, newPassword, currentSessionId }) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw ApiError.notFound('User not found');

  const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!isMatch) {
    throw ApiError.badRequest('Current password is incorrect');
  }

  const isSame = await bcrypt.compare(newPassword, user.passwordHash);
  if (isSame) {
    throw ApiError.badRequest('New password must be different from your current password');
  }

  const passwordHash = await bcrypt.hash(newPassword, 12);

  await prisma.$transaction([
    prisma.user.update({
      where: { id: userId },
      data: { passwordHash, passwordChangedAt: new Date() },
    }),
    // Revoke all other sessions for security
    prisma.session.deleteMany({
      where: {
        userId,
        ...(currentSessionId ? { id: { not: currentSessionId } } : {}),
      },
    }),
  ]);
};

const createPasswordResetToken = async (email) => {
  const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  // Always return neutral result so emails cannot be enumerated
  if (!user || !user.isActive) return { created: false };

  const rawToken = generateOpaqueToken(32);
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

  await prisma.passwordResetToken.create({
    data: {
      tokenHash,
      userId: user.id,
      expiresAt,
    },
  });

  // In production, send rawToken via transactional email provider (SMTP/Resend/SES)
  return { created: true, userId: user.id, rawToken: env.isProduction ? undefined : rawToken, expiresAt };
};

const resetPassword = async ({ token, newPassword }) => {
  const tokenHash = hashToken(token);
  const record = await prisma.passwordResetToken.findUnique({
    where: { tokenHash },
    include: { user: true },
  });

  if (!record || record.usedAt || record.expiresAt < new Date() || !record.user.isActive) {
    throw ApiError.badRequest('Invalid or expired password reset token');
  }

  const passwordHash = await bcrypt.hash(newPassword, 12);

  await prisma.$transaction([
    prisma.user.update({
      where: { id: record.userId },
      data: { passwordHash, passwordChangedAt: new Date() },
    }),
    prisma.passwordResetToken.update({
      where: { id: record.id },
      data: { usedAt: new Date() },
    }),
    prisma.session.deleteMany({ where: { userId: record.userId } }),
  ]);

  return { userId: record.userId };
};

module.exports = {
  login,
  logout,
  changePassword,
  createPasswordResetToken,
  resetPassword,
};
