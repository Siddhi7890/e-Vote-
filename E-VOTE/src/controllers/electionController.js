const Election = require('../models/Election');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { createAuditLog, getClientIp } = require('../middleware/auditLogger');

/**
 * @route   POST /api/elections
 * @desc    Create a new election
 * @access  Admin
 */
const createElection = asyncHandler(async (req, res) => {
  const {
    title,
    description,
    electionCode,
    candidates,
    cities,
    startDate,
    endDate,
    allowCrossCityVoting,
  } = req.body;

  const existing = await Election.findOne({
    electionCode: electionCode.toUpperCase(),
  });

  if (existing) {
    throw new ApiError(409, 'Election code already exists');
  }

  const election = await Election.create({
    title,
    description,
    electionCode: electionCode.toUpperCase(),
    candidates,
    cities,
    startDate,
    endDate,
    allowCrossCityVoting,
    createdBy: req.admin._id,
    status: 'draft',
  });

  await createAuditLog({
    action: 'ELECTION_CREATED',
    actorType: 'admin',
    actorId: req.admin._id,
    actorModel: 'Admin',
    actorIdentifier: req.admin.username,
    entityType: 'Election',
    entityId: election._id,
    status: 'success',
    message: `Election "${title}" created`,
    ipAddress: getClientIp(req),
    details: { electionCode: election.electionCode, cities },
  });

  res.status(201).json({
    success: true,
    message: 'Election created successfully',
    data: election,
  });
});

/**
 * @route   GET /api/elections
 * @desc    List elections (filterable)
 * @access  Public / Admin
 */
const listElections = asyncHandler(async (req, res) => {
  const filter = {};

  if (req.query.status) filter.status = req.query.status;
  if (req.query.city) filter.cities = req.query.city;

  const elections = await Election.find(filter)
    .populate('createdBy', 'username fullName')
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: elections.length,
    data: elections,
  });
});

/**
 * @route   GET /api/elections/:id
 * @desc    Get election by ID
 * @access  Public
 */
const getElection = asyncHandler(async (req, res) => {
  const election = await Election.findById(req.params.id).populate(
    'createdBy',
    'username fullName'
  );

  if (!election) {
    throw new ApiError(404, 'Election not found');
  }

  res.status(200).json({
    success: true,
    data: election,
  });
});

/**
 * @route   PATCH /api/elections/:id/status
 * @desc    Update election status
 * @access  Admin
 */
const updateElectionStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;

  const election = await Election.findById(req.params.id);

  if (!election) {
    throw new ApiError(404, 'Election not found');
  }

  const previousStatus = election.status;
  election.status = status;
  await election.save();

  await createAuditLog({
    action: 'ELECTION_STATUS_CHANGED',
    actorType: 'admin',
    actorId: req.admin._id,
    actorModel: 'Admin',
    actorIdentifier: req.admin.username,
    entityType: 'Election',
    entityId: election._id,
    status: 'success',
    message: `Status changed from ${previousStatus} to ${status}`,
    ipAddress: getClientIp(req),
    details: { previousStatus, newStatus: status },
  });

  res.status(200).json({
    success: true,
    message: `Election status updated to ${status}`,
    data: election,
  });
});

/**
 * @route   GET /api/elections/active
 * @desc    Get all currently active elections for a city
 * @access  Public (IoT kiosk)
 */
const getActiveElections = asyncHandler(async (req, res) => {
  const now = new Date();
  const { city } = req.query;

  const filter = {
    status: 'active',
    startDate: { $lte: now },
    endDate: { $gte: now },
  };

  if (city) {
    filter.cities = city;
  }

  const elections = await Election.find(filter).select(
    'title electionCode candidates cities startDate endDate allowCrossCityVoting'
  );

  res.status(200).json({
    success: true,
    count: elections.length,
    data: elections,
  });
});

module.exports = {
  createElection,
  listElections,
  getElection,
  updateElectionStatus,
  getActiveElections,
};
