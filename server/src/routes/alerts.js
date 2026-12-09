const router = require('express').Router();
const { Alert } = require('../models');
const { requireAuth } = require('../middleware/auth');
router.use(requireAuth);
router.get('/', async (req, res, next) => {
  try {
    const data = await Alert.find().populate('transactionId').sort({ createdAt: -1 }).limit(200);
    res.json({ success: true, message: 'Alerts retrieved', data });
  } catch (e) { next(e); }
});
router.patch('/:id/status', async (req, res, next) => {
  try {
    const allowed = ['OPEN', 'UNDER_REVIEW', 'RESOLVED', 'DISMISSED'];
    if (!allowed.includes(req.body.status)) return res.status(400).json({ success: false, message: 'Invalid alert status', errors: [] });
    const alert = await Alert.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
    if (!alert) return res.status(404).json({ success: false, message: 'Alert not found', errors: [] });
    res.json({ success: true, message: 'Alert updated', data: alert });
  } catch (e) { next(e); }
});
module.exports = router;
