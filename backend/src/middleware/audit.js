const prisma = require('../config/prisma');
const logger = require('../config/logger');

const logAuditEvent = async ({ req, userId, action, entity, entityId = null, metadata = null }) => {
  try {
    await prisma.auditLog.create({
      data: {
        userId: userId || req?.user?.id || null,
        action,
        entity,
        entityId: entityId ? String(entityId) : null,
        metadata: metadata || undefined,
        ipAddress: req?.ip || req?.socket?.remoteAddress || null,
        userAgent: req?.headers?.['user-agent']?.slice(0, 255) || null,
      },
    });
  } catch (err) {
    logger.warn('Failed to write audit log', { action, entity, error: err.message });
  }
};

module.exports = { logAuditEvent };
