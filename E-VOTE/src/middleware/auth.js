const Admin = require('../models/Admin');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const { verifyToken } = require('../utils/jwt');
const asyncHandler = require('../utils/asyncHandler');

const extractToken = (req) => {
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith('Bearer ')) {
    return authHeader.slice(7);
  }
  return null;
};

const protectAdmin = asyncHandler(async (req, _res, next) => {
  const token = extractToken(req);

  if (!token) {
    return next(new ApiError(401, 'Admin authentication required'));
  }

  const decoded = verifyToken(token);

  if (decoded.type !== 'admin') {
    return next(new ApiError(401, 'Invalid admin token'));
  }

  const admin = await Admin.findById(decoded.id);

  if (!admin || !admin.isActive) {
    return next(new ApiError(401, 'Admin account inactive or not found'));
  }

  if (admin.isLocked()) {
    return next(new ApiError(423, 'Admin account is temporarily locked'));
  }

  req.admin = admin;
  next();
});

const authorizeAdmin = (...roles) =>
  asyncHandler(async (req, _res, next) => {
    if (!req.admin) {
      return next(new ApiError(401, 'Admin authentication required'));
    }

    if (roles.length && !roles.includes(req.admin.role)) {
      return next(new ApiError(403, 'Insufficient permissions'));
    }

    next();
  });

const protectVoter = asyncHandler(async (req, _res, next) => {
  const token = extractToken(req);

  if (!token) {
    return next(new ApiError(401, 'Voter authentication required'));
  }

  const decoded = verifyToken(token);

  if (decoded.type !== 'voter') {
    return next(new ApiError(401, 'Invalid voter token'));
  }

  const user = await User.findById(decoded.id);

  if (!user || user.status !== 'active') {
    return next(new ApiError(401, 'Voter account inactive or not found'));
  }

  req.user = user;
  next();
});

module.exports = {
  protectAdmin,
  authorizeAdmin,
  protectVoter,
  extractToken,
};
