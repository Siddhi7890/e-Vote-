const express = require('express');
const {
  createElection,
  listElections,
  getElection,
  updateElectionStatus,
  getActiveElections,
} = require('../controllers/electionController');
const { protectAdmin, authorizeAdmin } = require('../middleware/auth');
const validate = require('../middleware/validate');
const {
  createElectionRules,
  updateElectionStatusRules,
  electionIdParam,
} = require('../validators');

const router = express.Router();

router.get('/active', getActiveElections);
router.get('/', listElections);
router.get('/:id', electionIdParam, validate, getElection);

router.post(
  '/',
  protectAdmin,
  authorizeAdmin('superadmin', 'admin'),
  createElectionRules,
  validate,
  createElection
);

router.patch(
  '/:id/status',
  protectAdmin,
  authorizeAdmin('superadmin', 'admin'),
  updateElectionStatusRules,
  validate,
  updateElectionStatus
);

module.exports = router;
