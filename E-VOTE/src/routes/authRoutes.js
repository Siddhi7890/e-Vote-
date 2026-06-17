const express = require('express');
const { adminLogin, getAdminProfile } = require('../controllers/authController');
const { protectAdmin } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { adminLoginRules } = require('../validators');

const router = express.Router();

router.post('/admin/login', adminLoginRules, validate, adminLogin);
router.get('/admin/me', protectAdmin, getAdminProfile);

module.exports = router;
