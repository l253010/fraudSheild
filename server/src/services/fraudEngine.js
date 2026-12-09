// FRAUD ENGINE: deterministic rules only. Scores are not fraud probabilities.
const RULES = [
  { id: 'HIGH_AMOUNT', name: 'High transaction amount', weight: 30 },
  { id: 'UNUSUAL_LOCATION', name: 'Unusual location', weight: 35 },
  { id: 'RAPID_TRANSACTIONS', name: 'Rapid repeated transactions', weight: 20 },
  { id: 'UNUSUAL_SPENDING', name: 'Unusual spending behavior', weight: 10 },
  { id: 'HIGH_FREQUENCY', name: 'High transaction frequency', weight: 5 }
];

function assessTransaction(tx, history = []) {
  const triggered = [];
  const add = (id, explanation, evidence) => {
    const rule = RULES.find(r => r.id === id);
    if (rule && !triggered.some(x => x.ruleId === id)) {
      triggered.push({ ruleId: id, ruleName: rule.name, contribution: rule.weight, explanation, evidence });
    }
  };

  if (tx.amount >= 100000) add('HIGH_AMOUNT', 'Transaction amount meets or exceeds the demo threshold.', { amount: tx.amount, threshold: 100000 });
  const locations = [...new Set(history.slice(0, 10).map(x => x.location).filter(Boolean))];
  if (locations.length >= 2 && !locations.includes(tx.location)) add('UNUSUAL_LOCATION', 'Location differs from the recent locations in the available transaction history.', { currentLocation: tx.location, recentLocations: locations });
  const recent = history.filter(x => Date.now() - new Date(x.occurredAt).getTime() <= 10 * 60 * 1000);
  if (recent.length >= 3) add('RAPID_TRANSACTIONS', 'At least three earlier transactions occurred in the previous ten minutes.', { previousTransactions: recent.length, windowMinutes: 10 });
  const amounts = history.slice(0, 20).map(x => Number(x.amount)).filter(n => Number.isFinite(n) && n > 0);
  if (amounts.length >= 5) {
    const avg = amounts.reduce((a, b) => a + b, 0) / amounts.length;
    if (tx.amount > avg * 3) add('UNUSUAL_SPENDING', 'Amount is more than three times the available recent average.', { amount: tx.amount, recentAverage: Math.round(avg) });
  }
  if (recent.length >= 5) add('HIGH_FREQUENCY', 'Transaction frequency exceeds the demo threshold.', { previousTransactions: recent.length, windowMinutes: 10 });

  const riskScore = Math.min(100, triggered.reduce((sum, r) => sum + r.contribution, 0));
  const riskLevel = riskScore >= 70 ? 'HIGH' : riskScore >= 30 ? 'MEDIUM' : 'LOW';
  return {
    riskScore, riskLevel, isFlagged: riskLevel !== 'LOW',
    triggeredRules: triggered,
    summary: triggered.length ? `${triggered.length} risk rule(s) triggered. Review the supporting evidence.` : 'No configured demo risk rules were triggered.'
  };
}

module.exports = { assessTransaction, RULES };
