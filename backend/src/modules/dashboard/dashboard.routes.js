const express = require('express');
const { requireAuth, requirePermission } = require('../../middleware/auth');
const { PERMISSIONS } = require('../../config/constants');
const dashboardController = require('./dashboard.controller');

const router = express.Router();

router.use(requireAuth);

router.get('/stats', requirePermission(PERMISSIONS.DASHBOARD_VIEW), dashboardController.stats);
router.get('/recent-activity', requirePermission(PERMISSIONS.DASHBOARD_VIEW), dashboardController.recentActivity);
router.get('/audit-logs', requirePermission(PERMISSIONS.AUDIT_VIEW), dashboardController.auditLogs);

module.exports = router;
