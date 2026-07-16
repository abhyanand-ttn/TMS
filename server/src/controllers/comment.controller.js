const asyncHandler = require('../middleware/asyncHandler');
const commentService = require('../services/comment.service');

const addComment = asyncHandler(async (req, res) => {
  const result = await commentService.addComment(req.params.id, req.body, req.user);
  res.status(201).json({ success: true, data: result });
});

const getComments = asyncHandler(async (req, res) => {
  const result = await commentService.getComments(req.params.id, req.user);
  res.status(200).json({ success: true, data: result });
});

module.exports = { addComment, getComments };
