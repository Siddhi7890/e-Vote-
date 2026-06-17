const mongoose = require('mongoose');

const candidateSchema = new mongoose.Schema(
  {
    candidateId: {
      type: String,
      required: true,
      trim: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    party: {
      type: String,
      trim: true,
      default: 'Independent',
    },
    city: {
      type: String,
      trim: true,
    },
    photoUrl: {
      type: String,
      trim: true,
    },
  },
  { _id: false }
);

const electionSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 2000,
    },
    electionCode: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    candidates: {
      type: [candidateSchema],
      validate: {
        validator: (candidates) => candidates.length >= 2,
        message: 'An election must have at least 2 candidates',
      },
    },
    cities: {
      type: [String],
      required: true,
      validate: {
        validator: (cities) => cities.length > 0,
        message: 'At least one city must be specified',
      },
    },
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
      required: true,
      validate: {
        validator(value) {
          return !this.startDate || value > this.startDate;
        },
        message: 'End date must be after start date',
      },
    },
    status: {
      type: String,
      enum: ['draft', 'active', 'completed', 'cancelled'],
      default: 'draft',
      index: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
      required: true,
    },
    totalVotes: {
      type: Number,
      default: 0,
      min: 0,
    },
    allowCrossCityVoting: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

electionSchema.index({ status: 1, startDate: 1, endDate: 1 });
electionSchema.index({ cities: 1 });

electionSchema.methods.isCurrentlyActive = function isCurrentlyActive() {
  const now = new Date();
  return (
    this.status === 'active' &&
    now >= this.startDate &&
    now <= this.endDate
  );
};

electionSchema.methods.getCandidateById = function getCandidateById(candidateId) {
  return this.candidates.find((c) => c.candidateId === candidateId);
};

module.exports = mongoose.model('Election', electionSchema);
