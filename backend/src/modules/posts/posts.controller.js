const asyncHandler = require('../../utils/asyncHandler');
const ApiResponse = require('../../utils/ApiResponse');
const { logAuditEvent } = require('../../middleware/audit');
const postsService = require('./posts.service');

const isAdminViewer = (req) => Boolean(req.user);

const list = asyncHandler(async (req, res) => {
  const { items, pagination } = await postsService.listPosts(req.query, isAdminViewer(req));
  return ApiResponse.paginated(res, items, pagination, 'Posts retrieved');
});

const getOne = asyncHandler(async (req, res) => {
  const post = await postsService.getPostByIdOrSlug(req.params.id, isAdminViewer(req));
  return ApiResponse.success(res, post, 'Post retrieved');
});

const create = asyncHandler(async (req, res) => {
  const post = await postsService.createPost(req.body, req.user.id);
  await logAuditEvent({
    req,
    action: 'POST_CREATED',
    entity: 'Post',
    entityId: post.id,
    metadata: { title: post.title, type: post.type, status: post.status },
  });
  return ApiResponse.created(res, post, 'Post created successfully');
});

const update = asyncHandler(async (req, res) => {
  const post = await postsService.updatePost(req.params.id, req.body);
  await logAuditEvent({
    req,
    action: 'POST_UPDATED',
    entity: 'Post',
    entityId: post.id,
    metadata: { title: post.title, status: post.status },
  });
  return ApiResponse.success(res, post, 'Post updated successfully');
});

const updateStatus = asyncHandler(async (req, res) => {
  const post = await postsService.updatePost(req.params.id, { status: req.body.status });
  await logAuditEvent({
    req,
    action: 'POST_STATUS_CHANGED',
    entity: 'Post',
    entityId: post.id,
    metadata: { status: post.status },
  });
  return ApiResponse.success(res, post, `Post status updated to ${post.status}`);
});

const remove = asyncHandler(async (req, res) => {
  await postsService.deletePost(req.params.id);
  await logAuditEvent({
    req,
    action: 'POST_DELETED',
    entity: 'Post',
    entityId: req.params.id,
  });
  return ApiResponse.success(res, null, 'Post deleted successfully');
});

module.exports = { list, getOne, create, update, updateStatus, remove };
