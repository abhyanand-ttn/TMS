const Comment = require('../models/Comment');

class CommentRepository {
  async findByTicket(ticketId) {
    return Comment.find({ ticketId })
      .populate('createdBy', 'name email role')
      .sort({ createdAt: 1 });
  }

  async create(data) {
    const comment = await Comment.create(data);
    return Comment.findById(comment._id).populate('createdBy', 'name email role');
  }
}

module.exports = new CommentRepository();
