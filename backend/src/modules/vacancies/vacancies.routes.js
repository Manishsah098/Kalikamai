const express = require('express');
const validate = require('../../middleware/validate');
const { requireAuth, attachOptionalAuth, requirePermission } = require('../../middleware/auth');
const { PERMISSIONS } = require('../../config/constants');
const vacanciesController = require('./vacancies.controller');
const { createVacancySchema, updateVacancySchema } = require('./vacancies.validator');

const router = express.Router();

router.get('/', attachOptionalAuth, vacanciesController.list);
router.get('/:id', attachOptionalAuth, vacanciesController.getOne);

router.post('/', requireAuth, requirePermission(PERMISSIONS.VACANCIES_WRITE), validate(createVacancySchema), vacanciesController.create);
router.put('/:id', requireAuth, requirePermission(PERMISSIONS.VACANCIES_WRITE), validate(updateVacancySchema), vacanciesController.update);
router.delete('/:id', requireAuth, requirePermission(PERMISSIONS.VACANCIES_DELETE), vacanciesController.remove);

module.exports = router;
