const router = require('express').Router();
const { Transaction, RiskAssessment, Alert } = require('../models');
const { requireAuth } = require('../middleware/auth');
router.use(requireAuth);

// Evidence-grounded fallback. AI providers can be added here without changing the API contract.
router.post('/chat', async (req, res, next) => {
  try {
    const question = String(req.body.message || '').trim();
    if (!question) return res.status(400).json({ success: false, message: 'message is required', errors: [] });
    const tx = await Transaction.findOne({ transactionCode: { $regex: question.match(/TX-[\w-]+/i)?.[0] || '__NO_MATCH__', $options: 'i' } });
    if (!tx) return res.json({ success: true, message: 'Assistant response', data: { answer: 'I could not identify a transaction in the database from your question. Include a transaction code such as TX-123 to inspect its stored evidence.', evidence: [], mode: 'deterministic-fallback' } });
    const risk = await RiskAssessment.findOne({ transactionId: tx._id }).sort({ createdAt: -1 });
    const alert = await Alert.findOne({ transactionId: tx._id });
    const ruleText = risk?.triggeredRules?.length ? risk.triggeredRules.map(r => `- ${r.ruleName} (+${r.contribution}): ${r.explanation}`).join('\n') : 'No fraud rules were recorded as triggered.';
    const answer = `Transaction ${tx.transactionCode} is ${risk?.riskLevel || 'not assessed'} risk with a score of ${risk?.riskScore ?? 'unavailable'}/100.\n${ruleText}\nAlert status: ${alert?.status || 'no alert recorded'}.\nThis score is a rule-based risk indicator, not a probability or confirmation of fraud.`;
    res.json({ success: true, message: 'Assistant response', data: { answer, evidence: [{ transactionCode: tx.transactionCode, amount: tx.amount, currency: tx.currency, location: tx.location }], mode: 'deterministic-fallback' } });
  } catch (e) { next(e); }
});
module.exports = router;
