const express = require('express');
const validate = require('../../middleware/validate');
const { requireAuth, attachOptionalAuth, requirePermission } = require('../../middleware/auth');
const { PERMISSIONS } = require('../../config/constants');
const projectsController = require('./projects.controller');
const { createProjectSchema, updateProjectSchema } = require('./projects.validator');

const router = express.Router();

router.get('/', attachOptionalAuth, projectsController.list);
router.get('/:id', attachOptionalAuth, projectsController.getOne);

router.post('/', requireAuth, requirePermission(PERMISSIONS.PROJECTS_WRITE), validate(createProjectSchema), projectsController.create);
router.put('/:id', requireAuth, requirePermission(PERMISSIONS.PROJECTS_WRITE), validate(updateProjectSchema), projectsController.update);
router.delete('/:id', requireAuth, requirePermission(PERMISSIONS.PROJECTS_DELETE), projectsController.remove);

module.exports = router;
