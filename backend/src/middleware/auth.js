const prisma = require('../config/prisma');
const env = require('../config/env');
const ApiError = require('../utils/ApiError');
const { hashToken } = require('../utils/token');

const extractUserPermissions = (user) => {
  if (!user || !user.role || !Array.isArray(user.role.permissions)) return [];
  return user.role.permissions.map((rp) => rp.permission.key);
};

const formatSafeUser = (user) => ({
  id: user.id,
  email: user.email,
  fullName: user.fullName,
  isActive: user.isActive,
  lastLoginAt: user.lastLoginAt,
  createdAt: user.createdAt,
  role: user.role
    ? {
        id: user.role.id,
        name: user.role.name,
        label: user.role.label,
      }
    : null,
  permissions: extractUserPermissions(user),
});

const loadSessionUser = async (rawToken) => {
  if (!rawToken) return null;
  const tokenHash = hashToken(rawToken);
  const session = await prisma.session.findUnique({
    where: { tokenHash },
    include: {
      user: {
        include: {
          role: {
            include: {
              permissions: {
                include: { permission: true },
              },
            },
          },
        },
      },
    },
  });

  if (!session) return null;
  if (session.expiresAt < new Date()) {
    await prisma.session.delete({ where: { id: session.id } }).catch(() => {});
    return null;
  }
  if (!session.user || !session.user.isActive) return null;

  return { session, user: session.user };
};

const attachOptionalAuth = async (req, res, next) => {
  try {
    const token = req.cookies?.[env.sessionCookieName];
    if (token) {
      const result = await loadSessionUser(token);
      if (result) {
        req.sessionRecord = result.session;
        req.user = formatSafeUser(result.user);
      }
    }
    next();
  } catch (err) {
    next(err);
  }
};

const requireAuth = async (req, res, next) => {
  try {
    const token = req.cookies?.[env.sessionCookieName];
    if (!token) {
      return next(ApiError.unauthorized('Authentication required. Please log in.'));
    }
    const result = await loadSessionUser(token);
    if (!result) {
      res.clearCookie(env.sessionCookieName, {
        httpOnly: true,
        sameSite: env.cookieSameSite,
        secure: env.cookieSecure,
        path: '/',
      });
      return next(ApiError.unauthorized('Your session has expired. Please log in again.'));
    }
    req.sessionRecord = result.session;
    req.user = formatSafeUser(result.user);
    return next();
  } catch (err) {
    return next(err);
  }
};

const requirePermission = (...requiredPermissions) => (req, res, next) => {
  if (!req.user) {
    return next(ApiError.unauthorized('Authentication required'));
  }
  if (req.user.role?.name === 'SUPER_ADMIN') {
    return next();
  }
  const hasAll = requiredPermissions.every((perm) => req.user.permissions.includes(perm));
  if (!hasAll) {
    return next(ApiError.forbidden('Insufficient permissions to perform this action'));
  }
  return next();
};

const requireRole = (...allowedRoles) => (req, res, next) => {
  if (!req.user) {
    return next(ApiError.unauthorized('Authentication required'));
  }
  if (!allowedRoles.includes(req.user.role?.name)) {
    return next(ApiError.forbidden('Your role is not authorized to access this resource'));
  }
  return next();
};

module.exports = {
  requireAuth,
  attachOptionalAuth,
  requirePermission,
  requireRole,
  formatSafeUser,
};
