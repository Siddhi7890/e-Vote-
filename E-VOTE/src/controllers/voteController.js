const mongoose = require('mongoose');
const Vote = require('../models/Vote');
const Election = require('../models/Election');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { verifyFingerprint } = require('../utils/fingerprint');
const { createAuditLog, getClientIp } = require('../middleware/auditLogger');

/**
 * Validates election eligibility and candidate existence.
 */
const validateElectionEligibility = async (electionId, user) => {
  const election = await Election.findById(electionId);

  if (!election) {
    throw new ApiError(404, 'Election not found');
  }

  if (!election.isCurrentlyActive()) {
    throw new ApiError(400, 'Election is not currently active');
  }

  if (!election.allowCrossCityVoting && !election.cities.includes(user.city)) {
    throw new ApiError(403, 'Voter city is not eligible for this election');
  }

  return election;
};

/**
 * @route   POST /api/votes/cast
 * @desc    Cast a vote with fingerprint re-verification
 * @access  Voter (JWT) or public with inline auth
 */
const castVote = asyncHandler(async (req, res) => {
  const { electionId, candidateId, fingerprintTemplate, deviceId, city } = req.body;
  const ip = getClientIp(req);

  let user = req.user;

  if (!user) {
    throw new ApiError(401, 'Voter authentication required. Authenticate first or provide a valid token.');
  }

  user = await User.findById(user._id).select('+fingerprintHash +fingerprintTemplate');

  const election = await validateElectionEligibility(electionId, user);

  const candidate = election.getCandidateById(candidateId);
  if (!candidate) {
    throw new ApiError(400, 'Invalid candidate for this election');
  }

  const { matched, score } = verifyFingerprint(
    fingerprintTemplate,
    user.fingerprintHash,
    user.fingerprintTemplate
  );

  if (!matched) {
    await createAuditLog({
      action: 'VOTE_REJECTED_INELIGIBLE',
      actorType: 'voter',
      actorId: user._id,
      actorModel: 'User',
      actorIdentifier: user.voterId,
      entityType: 'Election',
      entityId: election._id,
      status: 'failure',
      message: 'Fingerprint verification failed during vote casting',
      city: city || user.city,
      deviceId,
      ipAddress: ip,
    });
    throw new ApiError(401, 'Fingerprint verification failed. Vote not cast.');
  }

  const existingVote = await Vote.findOne({ election: electionId, user: user._id });

  if (existingVote) {
    await createAuditLog({
      action: 'VOTE_REJECTED_DUPLICATE',
      actorType: 'voter',
      actorId: user._id,
      actorModel: 'User',
      actorIdentifier: user.voterId,
      entityType: 'Election',
      entityId: election._id,
      status: 'warning',
      message: 'Duplicate vote attempt blocked',
      city: city || user.city,
      deviceId,
      ipAddress: ip,
    });
    throw new ApiError(409, 'You have already voted in this election');
  }

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const [vote] = await Vote.create(
      [
        {
          election: election._id,
          user: user._id,
          voterId: user.voterId,
          candidateId: candidate.candidateId,
          candidateName: candidate.name,
          city: city || user.city,
          deviceId,
          ipAddress: ip,
          fingerprintVerified: true,
          matchScore: score,
        },
      ],
      { session }
    );

    await Election.findByIdAndUpdate(
      election._id,
      { $inc: { totalVotes: 1 } },
      { session }
    );

    await session.commitTransaction();

    await createAuditLog({
      action: 'VOTE_CAST',
      actorType: 'voter',
      actorId: user._id,
      actorModel: 'User',
      actorIdentifier: user.voterId,
      entityType: 'Vote',
      entityId: vote._id,
      status: 'success',
      message: `Vote cast for ${candidate.name}`,
      city: city || user.city,
      deviceId,
      ipAddress: ip,
      details: {
        electionId: election._id,
        electionTitle: election.title,
        candidateId: candidate.candidateId,
        matchScore: score,
      },
    });

    res.status(201).json({
      success: true,
      message: 'Vote cast successfully',
      data: {
        voteId: vote._id,
        electionTitle: election.title,
        candidateName: candidate.name,
        votedAt: vote.votedAt,
        city: vote.city,
      },
    });
  } catch (err) {
    await session.abortTransaction();

    if (err.code === 11000) {
      await createAuditLog({
        action: 'VOTE_REJECTED_DUPLICATE',
        actorType: 'voter',
        actorId: user._id,
        actorModel: 'User',
        actorIdentifier: user.voterId,
        entityType: 'Election',
        entityId: election._id,
        status: 'warning',
        message: 'Duplicate vote blocked by unique index',
        city: city || user.city,
        deviceId,
        ipAddress: ip,
      });
      throw new ApiError(409, 'You have already voted in this election');
    }

    throw err;
  } finally {
    session.endSession();
  }
});

/**
 * @route   GET /api/votes/check/:electionId
 * @desc    Check if authenticated voter has already voted
 * @access  Voter
 */
const checkVoteStatus = asyncHandler(async (req, res) => {
  const { electionId } = req.params;

  const vote = await Vote.findOne({
    election: electionId,
    user: req.user._id,
  }).select('votedAt candidateName city');

  res.status(200).json({
    success: true,
    data: {
      hasVoted: !!vote,
      vote: vote || null,
    },
  });
});

/**
 * @route   GET /api/votes/election/:electionId/results
 * @desc    Calculate and return election results
 * @access  Admin
 */
const getElectionResults = asyncHandler(async (req, res) => {
  const { electionId } = req.params;

  const election = await Election.findById(electionId);
  if (!election) {
    throw new ApiError(404, 'Election not found');
  }

  const results = await Vote.aggregate([
    { $match: { election: election._id } },
    {
      $group: {
        _id: '$candidateId',
        candidateName: { $first: '$candidateName' },
        voteCount: { $sum: 1 },
        cities: { $addToSet: '$city' },
      },
    },
    { $sort: { voteCount: -1 } },
  ]);

  const cityBreakdown = await Vote.aggregate([
    { $match: { election: election._id } },
    {
      $group: {
        _id: { city: '$city', candidateId: '$candidateId' },
        candidateName: { $first: '$candidateName' },
        voteCount: { $sum: 1 },
      },
    },
    { $sort: { '_id.city': 1, voteCount: -1 } },
  ]);

  const totalVotes = results.reduce((sum, r) => sum + r.voteCount, 0);

  const enrichedResults = election.candidates.map((candidate) => {
    const result = results.find((r) => r._id === candidate.candidateId);
    const voteCount = result?.voteCount || 0;
    return {
      candidateId: candidate.candidateId,
      name: candidate.name,
      party: candidate.party,
      city: candidate.city,
      voteCount,
      percentage: totalVotes > 0 ? ((voteCount / totalVotes) * 100).toFixed(2) : '0.00',
    };
  }).sort((a, b) => b.voteCount - a.voteCount);

  const winner = enrichedResults[0]?.voteCount > 0 ? enrichedResults[0] : null;

  await createAuditLog({
    action: 'RESULTS_VIEWED',
    actorType: 'admin',
    actorId: req.admin._id,
    actorModel: 'Admin',
    actorIdentifier: req.admin.username,
    entityType: 'Election',
    entityId: election._id,
    status: 'success',
    message: `Results viewed for ${election.title}`,
    ipAddress: getClientIp(req),
  });

  res.status(200).json({
    success: true,
    data: {
      election: {
        id: election._id,
        title: election.title,
        electionCode: election.electionCode,
        status: election.status,
        cities: election.cities,
        startDate: election.startDate,
        endDate: election.endDate,
      },
      totalVotes,
      turnout: {
        registeredVotes: totalVotes,
        note: 'Compare against registered voter count for full turnout metrics',
      },
      results: enrichedResults,
      winner,
      cityBreakdown: cityBreakdown.map((item) => ({
        city: item._id.city,
        candidateId: item._id.candidateId,
        candidateName: item.candidateName,
        voteCount: item.voteCount,
      })),
    },
  });
});

module.exports = {
  castVote,
  checkVoteStatus,
  getElectionResults,
};
