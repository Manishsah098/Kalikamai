const asyncHandler = require('../../utils/asyncHandler');
const ApiResponse = require('../../utils/ApiResponse');
const { logAuditEvent } = require('../../middleware/audit');
const projectsService = require('./projects.service');

const list = asyncHandler(async (req, res) => {
  const { items, pagination } = await projectsService.listProjects(req.query, Boolean(req.user));
  return ApiResponse.paginated(res, items, pagination, 'Projects retrieved');
});

const getOne = asyncHandler(async (req, res) => {
  const project = await projectsService.getProjectByIdOrSlug(req.params.id, Boolean(req.user));
  return ApiResponse.success(res, project, 'Project retrieved');
});

const create = asyncHandler(async (req, res) => {
  const project = await projectsService.createProject(req.body, req.user.id);
  await logAuditEvent({
    req,
    action: 'PROJECT_CREATED',
    entity: 'Project',
    entityId: project.id,
    metadata: { title: project.title, projectStatus: project.projectStatus },
  });
  return ApiResponse.created(res, project, 'Project created successfully');
});

const update = asyncHandler(async (req, res) => {
  const project = await projectsService.updateProject(req.params.id, req.body);
  await logAuditEvent({
    req,
    action: 'PROJECT_UPDATED',
    entity: 'Project',
    entityId: project.id,
    metadata: { title: project.title },
  });
  return ApiResponse.success(res, project, 'Project updated successfully');
});

const remove = asyncHandler(async (req, res) => {
  await projectsService.deleteProject(req.params.id);
  await logAuditEvent({
    req,
    action: 'PROJECT_DELETED',
    entity: 'Project',
    entityId: req.params.id,
  });
  return ApiResponse.success(res, null, 'Project deleted successfully');
});

module.exports = { list, getOne, create, update, remove };
