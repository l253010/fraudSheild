const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { z } = require('zod');
const { User } = require('../models');
const { requireAuth } = require('../middleware/auth');

const registerSchema = z.object({ name: z.string().min(2), email: z.string().email(), password: z.string().min(8) });
router.post('/register', async (req, res, next) => {
  try {
    const input = registerSchema.parse(req.body);
    const email = input.email.toLowerCase();
    if (await User.findOne({ email })) return res.status(409).json({ success: false, message: 'Email already registered', errors: [] });
    const passwordHash = await bcrypt.hash(input.password, 12);
    const user = await User.create({ name: input.name, email, passwordHash });
    res.status(201).json({ success: true, message: 'Account created', data: { id: user.id, name: user.name, email: user.email } });
  } catch (e) { next(e); }
});
router.post('/login', async (req, res, next) => {
  try {
    const email = String(req.body.email || '').toLowerCase();
    const user = await User.findOne({ email }).select('+passwordHash');
    if (!user || !(await bcrypt.compare(String(req.body.password || ''), user.passwordHash))) return res.status(401).json({ success: false, message: 'Invalid email or password', errors: [] });
    const token = jwt.sign({ sub: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '1d' });
    res.json({ success: true, message: 'Login successful', data: { token, user: { id: user.id, name: user.name, email: user.email, role: user.role } } });
  } catch (e) { next(e); }
});
router.get('/me', requireAuth, (req, res) => res.json({ success: true, message: 'Current user', data: req.user }));
module.exports = router;
