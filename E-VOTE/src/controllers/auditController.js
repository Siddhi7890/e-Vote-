const AuditLog = require('../models/AuditLog');
const asyncHandler = require('../utils/asyncHandler');

/**
 * @route   GET /api/audit
 * @desc    Retrieve audit logs with filtering and pagination
 * @access  Admin
 */
const getAuditLogs = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 50;
  const skip = (page - 1) * limit;

  const filter = {};

  if (req.query.action) filter.action = req.query.action;
  if (req.query.city) filter.city = req.query.city;
  if (req.query.status) filter.status = req.query.status;
  if (req.query.actorType) filter.actorType = req.query.actorType;

  if (req.query.from || req.query.to) {
    filter.createdAt = {};
    if (req.query.from) filter.createdAt.$gte = new Date(req.query.from);
    if (req.query.to) filter.createdAt.$lte = new Date(req.query.to);
  }

  const [logs, total] = await Promise.all([
    AuditLog.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    AuditLog.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: logs,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  });
});

/**
 * @route   GET /api/audit/stats
 * @desc    Aggregated audit statistics
 * @access  Admin (superadmin)
 */
const getAuditStats = asyncHandler(async (req, res) => {
  const [byAction, byCity, recentFailures] = await Promise.all([
    AuditLog.aggregate([
      { $group: { _id: '$action', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    AuditLog.aggregate([
      { $match: { city: { $ne: null } } },
      { $group: { _id: '$city', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 20 },
    ]),
    AuditLog.find({ status: 'failure' })
      .sort({ createdAt: -1 })
      .limit(10)
      .select('action message actorIdentifier city createdAt'),
  ]);

  res.status(200).json({
    success: true,
    data: {
      byAction: byAction.map((a) => ({ action: a._id, count: a.count })),
      byCity: byCity.map((c) => ({ city: c._id, count: c.count })),
      recentFailures,
    },
  });
});

module.exports = {
  getAuditLogs,
  getAuditStats,
};
