const Admin = require('../models/Admin');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { signToken } = require('../utils/jwt');
const { createAuditLog, getClientIp } = require('../middleware/auditLogger');

const MAX_LOGIN_ATTEMPTS = 5;
const LOCK_TIME_MS = 15 * 60 * 1000;

/**
 * @route   POST /api/auth/admin/login
 * @desc    Admin login with JWT
 * @access  Public
 */
const adminLogin = asyncHandler(async (req, res) => {
  const { username, password } = req.body;
  const ip = getClientIp(req);

  const admin = await Admin.findOne({ username: username.toLowerCase() }).select(
    '+password'
  );

  if (!admin) {
    await createAuditLog({
      action: 'ADMIN_LOGIN_FAILED',
      actorType: 'admin',
      actorIdentifier: username,
      entityType: 'Admin',
      status: 'failure',
      message: 'Admin not found',
      ipAddress: ip,
    });
    throw new ApiError(401, 'Invalid credentials');
  }

  if (!admin.isActive) {
    throw new ApiError(403, 'Admin account is deactivated');
  }

  if (admin.isLocked()) {
    throw new ApiError(423, 'Account locked due to too many failed attempts. Try again later.');
  }

  const isMatch = await admin.comparePassword(password);

  if (!isMatch) {
    admin.loginAttempts += 1;

    if (admin.loginAttempts >= MAX_LOGIN_ATTEMPTS) {
      admin.lockUntil = new Date(Date.now() + LOCK_TIME_MS);
    }

    await admin.save();

    await createAuditLog({
      action: 'ADMIN_LOGIN_FAILED',
      actorType: 'admin',
      actorId: admin._id,
      actorModel: 'Admin',
      actorIdentifier: username,
      entityType: 'Admin',
      entityId: admin._id,
      status: 'failure',
      message: 'Invalid password',
      ipAddress: ip,
    });

    throw new ApiError(401, 'Invalid credentials');
  }

  admin.loginAttempts = 0;
  admin.lockUntil = undefined;
  admin.lastLogin = new Date();
  await admin.save();

  const token = signToken({
    id: admin._id,
    type: 'admin',
    role: admin.role,
  });

  await createAuditLog({
    action: 'ADMIN_LOGIN_SUCCESS',
    actorType: 'admin',
    actorId: admin._id,
    actorModel: 'Admin',
    actorIdentifier: admin.username,
    entityType: 'Admin',
    entityId: admin._id,
    status: 'success',
    message: 'Admin logged in successfully',
    ipAddress: ip,
  });

  res.status(200).json({
    success: true,
    message: 'Login successful',
    data: {
      token,
      admin: {
        id: admin._id,
        username: admin.username,
        email: admin.email,
        fullName: admin.fullName,
        role: admin.role,
        assignedCities: admin.assignedCities,
      },
    },
  });
});

/**
 * @route   GET /api/auth/admin/me
 * @desc    Get current admin profile
 * @access  Admin
 */
const getAdminProfile = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    data: req.admin,
  });
});

module.exports = {
  adminLogin,
  getAdminProfile,
};
