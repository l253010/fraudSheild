require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { User, Transaction, RiskAssessment, Alert } = require('./models');
const { assessTransaction } = require('./services/fraudEngine');

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI);
  await Promise.all([User.deleteMany({ email: 'demo@fraudshield.local' })]);
  const passwordHash = await bcrypt.hash('DemoPass123!', 12);
  const user = await User.create({ name: 'Demo Investigator', email: 'demo@fraudshield.local', passwordHash, role: 'ADMIN' });
  const samples = [
    { amount: 4200, merchant: 'Metro Mart', location: 'Lahore' },
    { amount: 8500, merchant: 'City Pharmacy', location: 'Lahore' },
    { amount: 175000, merchant: 'Electro Hub', location: 'Karachi' },
    { amount: 2300, merchant: 'Coffee Corner', location: 'Lahore' },
    { amount: 112000, merchant: 'Online Gadgets', location: 'Islamabad' }
  ];
  for (const [i, sample] of samples.entries()) {
    const tx = await Transaction.create({ ...sample, currency: 'PKR', userId: user._id, transactionCode: `TX-DEMO-${1001 + i}`, occurredAt: new Date(Date.now() - i * 3600000) });
    const history = i ? await Transaction.find({ userId: user._id, _id: { $ne: tx._id } }).sort({ occurredAt: -1 }).lean() : [];
    const result = assessTransaction(tx, history);
    const risk = await RiskAssessment.create({ transactionId: tx._id, ...result });
    if (result.isFlagged) await Alert.create({ transactionId: tx._id, riskAssessmentId: risk._id, title: `${result.riskLevel} risk transaction`, severity: result.riskLevel, description: result.summary });
  }
  console.log('Seed complete. Login: demo@fraudshield.local / DemoPass123!');
  await mongoose.disconnect();
}
seed().catch(e => { console.error(e); process.exit(1); });
