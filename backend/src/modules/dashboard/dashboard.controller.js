const asyncHandler = require('../../utils/asyncHandler');
const ApiResponse = require('../../utils/ApiResponse');
const dashboardService = require('./dashboard.service');

const stats = asyncHandler(async (req, res) => {
  const data = await dashboardService.getDashboardStats();
  return ApiResponse.success(res, data, 'Dashboard statistics retrieved');
});

const recentActivity = asyncHandler(async (req, res) => {
  const data = await dashboardService.getRecentActivity();
  return ApiResponse.success(res, data, 'Recent activity retrieved');
});

const auditLogs = asyncHandler(async (req, res) => {
  const { items, pagination } = await dashboardService.listAuditLogs(req.query);
  return ApiResponse.paginated(res, items, pagination, 'Audit logs retrieved');
});

module.exports = { stats, recentActivity, auditLogs };
