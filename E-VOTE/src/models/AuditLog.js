const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema(
  {
    action: {
      type: String,
      required: true,
      enum: [
        'VOTER_REGISTERED',
        'VOTER_AUTH_SUCCESS',
        'VOTER_AUTH_FAILED',
        'VOTE_CAST',
        'VOTE_REJECTED_DUPLICATE',
        'VOTE_REJECTED_INELIGIBLE',
        'ADMIN_LOGIN_SUCCESS',
        'ADMIN_LOGIN_FAILED',
        'ELECTION_CREATED',
        'ELECTION_UPDATED',
        'ELECTION_STATUS_CHANGED',
        'RESULTS_VIEWED',
        'USER_SUSPENDED',
        'SYSTEM_ERROR',
      ],
      index: true,
    },
    actorType: {
      type: String,
      enum: ['voter', 'admin', 'system', 'device'],
      required: true,
    },
    actorId: {
      type: mongoose.Schema.Types.ObjectId,
      refPath: 'actorModel',
    },
    actorModel: {
      type: String,
      enum: ['User', 'Admin', null],
      default: null,
    },
    actorIdentifier: {
      type: String,
      trim: true,
    },
    entityType: {
      type: String,
      enum: ['User', 'Vote', 'Election', 'Admin', 'System'],
    },
    entityId: {
      type: mongoose.Schema.Types.ObjectId,
    },
    details: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    ipAddress: {
      type: String,
      trim: true,
    },
    deviceId: {
      type: String,
      trim: true,
    },
    city: {
      type: String,
      trim: true,
      index: true,
    },
    status: {
      type: String,
      enum: ['success', 'failure', 'warning'],
      default: 'success',
    },
    message: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

auditLogSchema.index({ createdAt: -1 });
auditLogSchema.index({ action: 1, createdAt: -1 });
auditLogSchema.index({ actorIdentifier: 1 });

module.exports = mongoose.model('AuditLog', auditLogSchema);
