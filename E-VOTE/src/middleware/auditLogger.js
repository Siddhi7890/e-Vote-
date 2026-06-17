const AuditLog = require('../models/AuditLog');

const getClientIp = (req) => {
  const forwarded = req.headers['x-forwarded-for'];
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  return req.ip || req.socket?.remoteAddress || 'unknown';
};

/**
 * Persists an audit log entry. Failures are swallowed so logging never blocks requests.
 */
const createAuditLog = async (data) => {
  try {
    await AuditLog.create(data);
  } catch (err) {
    console.error('Audit log write failed:', err.message);
  }
};

const logAudit = (payload) => async (req, _res, next) => {
  const resolved =
    typeof payload === 'function'
      ? payload(req)
      : payload;

  if (resolved) {
    await createAuditLog({
      ipAddress: getClientIp(req),
      deviceId: req.body?.deviceId || req.headers['x-device-id'] || null,
      city: req.body?.city || req.user?.city || null,
      ...resolved,
    });
  }

  next();
};

module.exports = {
  createAuditLog,
  logAudit,
  getClientIp,
};
