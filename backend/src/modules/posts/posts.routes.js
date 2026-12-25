const express = require('express');
const validate = require('../../middleware/validate');
const { requireAuth, attachOptionalAuth, requirePermission } = require('../../middleware/auth');
const { PERMISSIONS } = require('../../config/constants');
const postsController = require('./posts.controller');
const { createPostSchema, updatePostSchema, updatePostStatusSchema } = require('./posts.validator');

const router = express.Router();

router.get('/', attachOptionalAuth, postsController.list);
router.get('/:id', attachOptionalAuth, postsController.getOne);

router.post('/', requireAuth, requirePermission(PERMISSIONS.POSTS_WRITE), validate(createPostSchema), postsController.create);
router.put('/:id', requireAuth, requirePermission(PERMISSIONS.POSTS_WRITE), validate(updatePostSchema), postsController.update);
router.patch('/:id/status', requireAuth, requirePermission(PERMISSIONS.POSTS_WRITE), validate(updatePostStatusSchema), postsController.updateStatus);
router.delete('/:id', requireAuth, requirePermission(PERMISSIONS.POSTS_DELETE), postsController.remove);

module.exports = router;
