const router = require('express').Router();
const { Transaction, Alert, RiskAssessment } = require('../models');
const { requireAuth } = require('../middleware/auth');
router.use(requireAuth);
router.get('/stats', async (req, res, next) => {
  try {
    const [transactions, alerts, highRisk, openAlerts] = await Promise.all([
      Transaction.countDocuments(), Alert.countDocuments(), RiskAssessment.countDocuments({ riskLevel: 'HIGH' }), Alert.countDocuments({ status: 'OPEN' })
    ]);
    res.json({ success: true, message: 'Dashboard statistics', data: { transactions, alerts, highRisk, openAlerts } });
  } catch (e) { next(e); }
});
router.get('/activity', async (req, res, next) => {
  try { const data = await Transaction.find().sort({ createdAt: -1 }).limit(8).lean(); res.json({ success: true, message: 'Recent activity', data }); }
  catch (e) { next(e); }
});
module.exports = router;
