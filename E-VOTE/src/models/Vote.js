const mongoose = require('mongoose');

const voteSchema = new mongoose.Schema(
  {
    election: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Election',
      required: true,
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    voterId: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },
    candidateId: {
      type: String,
      required: true,
      trim: true,
    },
    candidateName: {
      type: String,
      required: true,
      trim: true,
    },
    city: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    deviceId: {
      type: String,
      trim: true,
    },
    ipAddress: {
      type: String,
      trim: true,
    },
    fingerprintVerified: {
      type: Boolean,
      default: true,
    },
    matchScore: {
      type: Number,
      min: 0,
      max: 1,
    },
    votedAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Duplicate vote prevention: one vote per user per election
voteSchema.index({ election: 1, user: 1 }, { unique: true });
voteSchema.index({ election: 1, candidateId: 1 });
voteSchema.index({ election: 1, city: 1 });

module.exports = mongoose.model('Vote', voteSchema);
