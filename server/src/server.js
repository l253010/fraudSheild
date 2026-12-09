require('dotenv').config();
const http = require('http');
const { Server } = require('socket.io');
const app = require('./app');
const connectDB = require('./config/db');

async function start() {
  await connectDB();
  const server = http.createServer(app);
  const io = new Server(server, { cors: { origin: process.env.CLIENT_URL || 'http://localhost:5173' } });
  app.set('io', io);
  io.on('connection', socket => {
    console.log(`Socket connected: ${socket.id}`);
    socket.on('disconnect', () => console.log(`Socket disconnected: ${socket.id}`));
  });
  const port = process.env.PORT || 5000;
  server.listen(port, () => console.log(`FraudShield API listening on ${port}`));
}
start().catch(err => { console.error('Server startup failed:', err.message); process.exit(1); });
