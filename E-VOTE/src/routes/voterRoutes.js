const express = require('express');
const {
  registerVoter,
  authenticateVoter,
  getVoterProfile,
  listVoters,
} = require('../controllers/voterController');
const { protectAdmin, protectVoter } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { voterRegistrationRules, fingerprintAuthRules } = require('../validators');

const router = express.Router();

router.post('/register', voterRegistrationRules, validate, registerVoter);
router.post('/authenticate', fingerprintAuthRules, validate, authenticateVoter);
router.get('/me', protectVoter, getVoterProfile);
router.get('/', protectAdmin, listVoters);

module.exports = router;
