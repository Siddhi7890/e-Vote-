const express = require('express');
const authRoutes = require('./authRoutes');
const voterRoutes = require('./voterRoutes');
const voteRoutes = require('./voteRoutes');
const electionRoutes = require('./electionRoutes');
const auditRoutes = require('./auditRoutes');

const router = express.Router();

router.get('/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'E-Vote API is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
  });
});

router.use('/auth', authRoutes);
router.use('/voters', voterRoutes);
router.use('/votes', voteRoutes);
router.use('/elections', electionRoutes);
router.use('/audit', auditRoutes);

module.exports = router;
