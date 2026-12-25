const asyncHandler = require('../../utils/asyncHandler');
const ApiResponse = require('../../utils/ApiResponse');
const { logAuditEvent } = require('../../middleware/audit');
const vacanciesService = require('./vacancies.service');

const list = asyncHandler(async (req, res) => {
  const { items, pagination } = await vacanciesService.listVacancies(req.query, Boolean(req.user));
  return ApiResponse.paginated(res, items, pagination, 'Vacancies retrieved');
});

const getOne = asyncHandler(async (req, res) => {
  const vacancy = await vacanciesService.getVacancyById(req.params.id, Boolean(req.user));
  return ApiResponse.success(res, vacancy, 'Vacancy retrieved');
});

const create = asyncHandler(async (req, res) => {
  const vacancy = await vacanciesService.createVacancy(req.body);
  await logAuditEvent({
    req,
    action: 'VACANCY_CREATED',
    entity: 'Vacancy',
    entityId: vacancy.id,
    metadata: { title: vacancy.title, type: vacancy.type },
  });
  return ApiResponse.created(res, vacancy, 'Vacancy created successfully');
});

const update = asyncHandler(async (req, res) => {
  const vacancy = await vacanciesService.updateVacancy(req.params.id, req.body);
  await logAuditEvent({
    req,
    action: 'VACANCY_UPDATED',
    entity: 'Vacancy',
    entityId: vacancy.id,
    metadata: { title: vacancy.title, isActive: vacancy.isActive },
  });
  return ApiResponse.success(res, vacancy, 'Vacancy updated successfully');
});

const remove = asyncHandler(async (req, res) => {
  await vacanciesService.deleteVacancy(req.params.id);
  await logAuditEvent({
    req,
    action: 'VACANCY_DELETED',
    entity: 'Vacancy',
    entityId: req.params.id,
  });
  return ApiResponse.success(res, null, 'Vacancy deleted successfully');
});

module.exports = { list, getOne, create, update, remove };
