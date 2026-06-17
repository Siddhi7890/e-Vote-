const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { hashFingerprint, verifyFingerprint } = require('../utils/fingerprint');
const { signToken } = require('../utils/jwt');
const { createAuditLog, getClientIp } = require('../middleware/auditLogger');

const generateVoterId = async () => {
  const count = await User.countDocuments();
  const year = new Date().getFullYear();
  return `VTR-${year}-${String(count + 1).padStart(6, '0')}`;
};

/**
 * @route   POST /api/voters/register
 * @desc    Register a new voter with biometric fingerprint
 * @access  Public (IoT kiosk)
 */
const registerVoter = asyncHandler(async (req, res) => {
  const {
    firstName,
    lastName,
    email,
    nationalId,
    city,
    fingerprintTemplate,
    deviceId,
  } = req.body;

  const existing = await User.findOne({
    $or: [{ email }, { nationalId }],
  });

  if (existing) {
    throw new ApiError(409, 'Voter with this email or national ID already exists');
  }

  const voterId = await generateVoterId();
  const fingerprintHash = hashFingerprint(fingerprintTemplate);

  const user = await User.create({
    voterId,
    firstName,
    lastName,
    email,
    nationalId,
    city,
    fingerprintHash,
    fingerprintTemplate,
    deviceId,
    isVerified: true,
    isRegistered: true,
  });

  await createAuditLog({
    action: 'VOTER_REGISTERED',
    actorType: 'voter',
    actorId: user._id,
    actorModel: 'User',
    actorIdentifier: user.voterId,
    entityType: 'User',
    entityId: user._id,
    status: 'success',
    message: `Voter registered in ${city}`,
    city,
    deviceId,
    ipAddress: getClientIp(req),
    details: { email, nationalId },
  });

  res.status(201).json({
    success: true,
    message: 'Voter registered successfully',
    data: {
      voterId: user.voterId,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      city: user.city,
      registrationDate: user.registrationDate,
    },
  });
});

/**
 * @route   POST /api/voters/authenticate
 * @desc    Authenticate voter via fingerprint (IoT biometric scan)
 * @access  Public (IoT kiosk)
 */
const authenticateVoter = asyncHandler(async (req, res) => {
  const { voterId, nationalId, fingerprintTemplate, deviceId, city } = req.body;
  const ip = getClientIp(req);

  if (!voterId && !nationalId) {
    throw new ApiError(400, 'Either voterId or nationalId is required');
  }

  const query = voterId ? { voterId: voterId.toUpperCase() } : { nationalId };

  const user = await User.findOne(query).select('+fingerprintHash +fingerprintTemplate');

  if (!user) {
    await createAuditLog({
      action: 'VOTER_AUTH_FAILED',
      actorType: 'device',
      actorIdentifier: voterId || nationalId,
      entityType: 'User',
      status: 'failure',
      message: 'Voter not found',
      city,
      deviceId,
      ipAddress: ip,
    });
    throw new ApiError(404, 'Voter not found');
  }

  if (user.status !== 'active') {
    await createAuditLog({
      action: 'VOTER_AUTH_FAILED',
      actorType: 'voter',
      actorId: user._id,
      actorModel: 'User',
      actorIdentifier: user.voterId,
      entityType: 'User',
      entityId: user._id,
      status: 'failure',
      message: `Account status: ${user.status}`,
      city,
      deviceId,
      ipAddress: ip,
    });
    throw new ApiError(403, `Voter account is ${user.status}`);
  }

  const { matched, score } = verifyFingerprint(
    fingerprintTemplate,
    user.fingerprintHash,
    user.fingerprintTemplate
  );

  if (!matched) {
    await createAuditLog({
      action: 'VOTER_AUTH_FAILED',
      actorType: 'voter',
      actorId: user._id,
      actorModel: 'User',
      actorIdentifier: user.voterId,
      entityType: 'User',
      entityId: user._id,
      status: 'failure',
      message: 'Fingerprint mismatch',
      city,
      deviceId,
      ipAddress: ip,
      details: { matchScore: score },
    });
    throw new ApiError(401, 'Fingerprint authentication failed');
  }

  user.lastAuthAt = new Date();
  if (deviceId) user.deviceId = deviceId;
  await user.save();

  const token = signToken(
    {
      id: user._id,
      type: 'voter',
      voterId: user.voterId,
      city: user.city,
    },
    process.env.JWT_VOTER_EXPIRES_IN || '2h'
  );

  await createAuditLog({
    action: 'VOTER_AUTH_SUCCESS',
    actorType: 'voter',
    actorId: user._id,
    actorModel: 'User',
    actorIdentifier: user.voterId,
    entityType: 'User',
    entityId: user._id,
    status: 'success',
    message: 'Fingerprint authentication successful',
    city: city || user.city,
    deviceId,
    ipAddress: ip,
    details: { matchScore: score },
  });

  res.status(200).json({
    success: true,
    message: 'Authentication successful',
    data: {
      token,
      voter: {
        id: user._id,
        voterId: user.voterId,
        firstName: user.firstName,
        lastName: user.lastName,
        city: user.city,
        matchScore: score,
      },
    },
  });
});

/**
 * @route   GET /api/voters/me
 * @desc    Get authenticated voter profile
 * @access  Voter
 */
const getVoterProfile = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    data: req.user,
  });
});

/**
 * @route   GET /api/voters
 * @desc    List all registered voters
 * @access  Admin
 */
const listVoters = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 20;
  const skip = (page - 1) * limit;

  const filter = {};
  if (req.query.city) filter.city = req.query.city;
  if (req.query.status) filter.status = req.query.status;

  const [voters, total] = await Promise.all([
    User.find(filter)
      .select('-fingerprintHash -fingerprintTemplate')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    User.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: voters,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  });
});

module.exports = {
  registerVoter,
  authenticateVoter,
  getVoterProfile,
  listVoters,
};
