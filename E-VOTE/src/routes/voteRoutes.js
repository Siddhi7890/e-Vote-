const express = require('express');
const {
  castVote,
  checkVoteStatus,
  getElectionResults,
} = require('../controllers/voteController');
const { protectAdmin, protectVoter } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { castVoteRules, electionIdParam } = require('../validators');

const router = express.Router();

router.post('/cast', protectVoter, castVoteRules, validate, castVote);
router.get('/check/:electionId', protectVoter, electionIdParam, validate, checkVoteStatus);
router.get(
  '/election/:electionId/results',
  protectAdmin,
  electionIdParam,
  validate,
  getElectionResults
);

module.exports = router;
