const router = require('express').Router();
const { z } = require('zod');
const { Transaction, RiskAssessment, Alert, AuditLog } = require('../models');
const { assessTransaction } = require('../services/fraudEngine');
const { requireAuth } = require('../middleware/auth');

router.use(requireAuth);
router.get('/', async (req, res, next) => {
  try {
    const rows = await Transaction.find().sort({ occurredAt: -1 }).limit(200).lean();
    const ids = rows.map(x => x._id);
    const risks = await RiskAssessment.find({ transactionId: { $in: ids } }).sort({ createdAt: -1 }).lean();
    const latest = new Map();
    risks.forEach(r => { if (!latest.has(String(r.transactionId))) latest.set(String(r.transactionId), r); });
    res.json({ success: true, message: 'Transactions retrieved', data: rows.map(t => ({ ...t, riskAssessment: latest.get(String(t._id)) || null })) });
  } catch (e) { next(e); }
});
router.post('/', async (req, res, next) => {
  try {
    const schema = z.object({ amount: z.number().positive(), currency: z.string().length(3).optional(), merchant: z.string().min(1), location: z.string().min(1), occurredAt: z.string().datetime().optional() });
    const input = schema.parse(req.body);
    const tx = await Transaction.create({ ...input, userId: req.user._id, transactionCode: `TX-${Date.now()}`, occurredAt: input.occurredAt ? new Date(input.occurredAt) : new Date() });
    const history = await Transaction.find({ userId: req.user._id, _id: { $ne: tx._id } }).sort({ occurredAt: -1 }).limit(30).lean();
    const assessment = assessTransaction(tx, history);
    const risk = await RiskAssessment.create({ transactionId: tx._id, ...assessment });
    let alert = null;
    if (assessment.isFlagged) {
      alert = await Alert.create({ transactionId: tx._id, riskAssessmentId: risk._id, title: `${assessment.riskLevel} risk transaction`, severity: assessment.riskLevel, description: assessment.summary });
    }
    await AuditLog.create({ actorId: req.user._id, action: 'TRANSACTION_CREATED', entityType: 'Transaction', entityId: String(tx._id) });
    const io = req.app.get('io');
    io.emit('transaction:new', { transaction: tx, riskAssessment: risk });
    if (alert) io.emit('alert:new', { alert });
    res.status(201).json({ success: true, message: 'Transaction created and assessed', data: { transaction: tx, riskAssessment: risk, alert } });
  } catch (e) { next(e); }
});
router.get('/:id', async (req, res, next) => {
  try {
    const tx = await Transaction.findById(req.params.id);
    if (!tx) return res.status(404).json({ success: false, message: 'Transaction not found', errors: [] });
    const risk = await RiskAssessment.findOne({ transactionId: tx._id }).sort({ createdAt: -1 });
    res.json({ success: true, message: 'Transaction retrieved', data: { transaction: tx, riskAssessment: risk } });
  } catch (e) { next(e); }
});
module.exports = router;
