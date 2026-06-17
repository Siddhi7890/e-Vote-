const express = require('express');
const { getAuditLogs, getAuditStats } = require('../controllers/auditController');
const { protectAdmin, authorizeAdmin } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { auditLogQueryRules } = require('../validators');

const router = express.Router();

router.use(protectAdmin);

router.get('/', auditLogQueryRules, validate, getAuditLogs);
router.get('/stats', authorizeAdmin('superadmin', 'admin'), getAuditStats);

module.exports = router;
