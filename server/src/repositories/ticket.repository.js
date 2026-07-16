const Ticket = require('../models/Ticket');

class TicketRepository {
  async findWithFilters(filter, options = {}) {
    const { page = 1, limit = 10, sort = '-createdAt' } = options;
    const skip = (page - 1) * limit;

    const query = Ticket.find(filter)
      .populate('createdBy', 'name email role')
      .populate('assignedTo', 'name email role')
      .sort(sort)
      .skip(skip)
      .limit(limit);

    const [data, total] = await Promise.all([
      query.exec(),
      Ticket.countDocuments(filter),
    ]);

    return {
      data,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findById(id) {
    return Ticket.findById(id)
      .populate('createdBy', 'name email role')
      .populate('assignedTo', 'name email role');
  }

  async create(data) {
    const ticket = await Ticket.create(data);
    return this.findById(ticket._id);
  }

  async updateById(id, data) {
    const ticket = await Ticket.findByIdAndUpdate(id, data, {
      new: true,
      runValidators: true,
    })
      .populate('createdBy', 'name email role')
      .populate('assignedTo', 'name email role');

    return ticket;
  }
}

module.exports = new TicketRepository();
