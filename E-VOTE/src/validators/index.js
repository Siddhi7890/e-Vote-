const { body, param, query } = require('express-validator');

const voterRegistrationRules = [
  body('firstName').trim().notEmpty().withMessage('First name is required'),
  body('lastName').trim().notEmpty().withMessage('Last name is required'),
  body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('nationalId').trim().notEmpty().withMessage('National ID is required'),
  body('city').trim().notEmpty().withMessage('City is required'),
  body('fingerprintTemplate')
    .trim()
    .notEmpty()
    .withMessage('Fingerprint template is required')
    .isLength({ min: 32 })
    .withMessage('Fingerprint template must be at least 32 characters'),
  body('deviceId').optional().trim(),
];

const fingerprintAuthRules = [
  body('voterId').optional().trim(),
  body('nationalId').optional().trim(),
  body('fingerprintTemplate')
    .trim()
    .notEmpty()
    .withMessage('Fingerprint template is required'),
  body('deviceId').optional().trim(),
  body('city').optional().trim(),
];

const castVoteRules = [
  body('electionId').isMongoId().withMessage('Valid election ID is required'),
  body('candidateId').trim().notEmpty().withMessage('Candidate ID is required'),
  body('fingerprintTemplate')
    .trim()
    .notEmpty()
    .withMessage('Fingerprint verification required for vote casting'),
  body('deviceId').optional().trim(),
  body('city').optional().trim(),
];

const adminLoginRules = [
  body('username').trim().notEmpty().withMessage('Username is required'),
  body('password').notEmpty().withMessage('Password is required'),
];

const createElectionRules = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('electionCode').trim().notEmpty().withMessage('Election code is required'),
  body('description').optional().trim(),
  body('candidates')
    .isArray({ min: 2 })
    .withMessage('At least 2 candidates are required'),
  body('candidates.*.candidateId').trim().notEmpty(),
  body('candidates.*.name').trim().notEmpty(),
  body('candidates.*.party').optional().trim(),
  body('candidates.*.city').optional().trim(),
  body('cities').isArray({ min: 1 }).withMessage('At least one city is required'),
  body('startDate').isISO8601().withMessage('Valid start date is required'),
  body('endDate').isISO8601().withMessage('Valid end date is required'),
  body('allowCrossCityVoting').optional().isBoolean(),
];

const updateElectionStatusRules = [
  param('id').isMongoId().withMessage('Valid election ID is required'),
  body('status')
    .isIn(['draft', 'active', 'completed', 'cancelled'])
    .withMessage('Invalid election status'),
];

const electionIdParam = [
  param('electionId')
    .isMongoId()
    .withMessage('Valid election ID is required'),
];

const auditLogQueryRules = [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('action').optional().trim(),
  query('city').optional().trim(),
];

module.exports = {
  voterRegistrationRules,
  fingerprintAuthRules,
  castVoteRules,
  adminLoginRules,
  createElectionRules,
  updateElectionStatusRules,
  electionIdParam,
  auditLogQueryRules,
};
