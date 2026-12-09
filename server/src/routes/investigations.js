const router = require('express').Router();
const { Investigation, InvestigationNote } = require('../models');
const { requireAuth } = require('../middleware/auth');
router.use(requireAuth);
router.get('/', async (req, res, next) => {
  try { const data = await Investigation.find().populate({ path: 'alertId', populate: { path: 'transactionId' } }).sort({ createdAt: -1 }); res.json({ success: true, message: 'Investigations retrieved', data }); }
  catch (e) { next(e); }
});
router.post('/', async (req, res, next) => {
  try {
    if (!req.body.alertId) return res.status(400).json({ success: false, message: 'alertId is required', errors: [] });
    const data = await Investigation.create({ alertId: req.body.alertId, assignedTo: req.user._id });
    res.status(201).json({ success: true, message: 'Investigation created', data });
  } catch (e) { next(e); }
});
router.post('/:id/notes', async (req, res, next) => {
  try {
    const body = String(req.body.body || '').trim();
    if (!body) return res.status(400).json({ success: false, message: 'Note body is required', errors: [] });
    const data = await InvestigationNote.create({ investigationId: req.params.id, authorId: req.user._id, body });
    res.status(201).json({ success: true, message: 'Note added', data });
  } catch (e) { next(e); }
});
router.patch('/:id', async (req, res, next) => {
  try {
    const allowed = ['OPEN', 'IN_PROGRESS', 'CLOSED'];
    if (!allowed.includes(req.body.status)) return res.status(400).json({ success: false, message: 'Invalid investigation status', errors: [] });
    const data = await Investigation.findByIdAndUpdate(req.params.id, { status: req.body.status, conclusion: req.body.conclusion }, { new: true });
    if (!data) return res.status(404).json({ success: false, message: 'Investigation not found', errors: [] });
    req.app.get('io').emit('investigation:updated', { investigation: data });
    res.json({ success: true, message: 'Investigation updated', data });
  } catch (e) { next(e); }
});
module.exports = router;
