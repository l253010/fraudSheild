const mongoose = require('mongoose');
const { Schema, model } = mongoose;

const userSchema = new Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ['ADMIN', 'INVESTIGATOR'], default: 'INVESTIGATOR' }
}, { timestamps: true });

const transactionSchema = new Schema({
  transactionCode: { type: String, unique: true, index: true },
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  amount: { type: Number, required: true, min: 0 },
  currency: { type: String, default: 'PKR' },
  merchant: { type: String, required: true },
  location: { type: String, required: true },
  status: { type: String, enum: ['COMPLETED', 'PENDING', 'DECLINED'], default: 'COMPLETED' },
  occurredAt: { type: Date, default: Date.now }
}, { timestamps: true });

const riskAssessmentSchema = new Schema({
  transactionId: { type: Schema.Types.ObjectId, ref: 'Transaction', required: true, index: true },
  riskScore: { type: Number, min: 0, max: 100, required: true },
  riskLevel: { type: String, enum: ['LOW', 'MEDIUM', 'HIGH'], required: true },
  isFlagged: { type: Boolean, default: false },
  triggeredRules: [{ ruleId: String, ruleName: String, contribution: Number, explanation: String, evidence: Schema.Types.Mixed }],
  summary: String
}, { timestamps: true });

const alertSchema = new Schema({
  transactionId: { type: Schema.Types.ObjectId, ref: 'Transaction', required: true, index: true },
  riskAssessmentId: { type: Schema.Types.ObjectId, ref: 'RiskAssessment' },
  title: String,
  severity: { type: String, enum: ['MEDIUM', 'HIGH'], required: true },
  status: { type: String, enum: ['OPEN', 'UNDER_REVIEW', 'RESOLVED', 'DISMISSED'], default: 'OPEN' },
  description: String
}, { timestamps: true });

const investigationSchema = new Schema({
  alertId: { type: Schema.Types.ObjectId, ref: 'Alert', required: true },
  assignedTo: { type: Schema.Types.ObjectId, ref: 'User' },
  status: { type: String, enum: ['OPEN', 'IN_PROGRESS', 'CLOSED'], default: 'OPEN' },
  conclusion: String
}, { timestamps: true });

const noteSchema = new Schema({
  investigationId: { type: Schema.Types.ObjectId, ref: 'Investigation', required: true, index: true },
  authorId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  body: { type: String, required: true, maxlength: 3000 }
}, { timestamps: true });

const auditSchema = new Schema({
  actorId: { type: Schema.Types.ObjectId, ref: 'User' },
  action: { type: String, required: true },
  entityType: String,
  entityId: String,
  details: Schema.Types.Mixed
}, { timestamps: true });

const conversationSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  messages: [{ role: { type: String, enum: ['user', 'assistant'] }, content: String, createdAt: { type: Date, default: Date.now } }]
}, { timestamps: true });

module.exports = {
  User: model('User', userSchema),
  Transaction: model('Transaction', transactionSchema),
  RiskAssessment: model('RiskAssessment', riskAssessmentSchema),
  Alert: model('Alert', alertSchema),
  Investigation: model('Investigation', investigationSchema),
  InvestigationNote: model('InvestigationNote', noteSchema),
  AuditLog: model('AuditLog', auditSchema),
  Conversation: model('Conversation', conversationSchema)
};
