import http from 'http';
import { Server } from 'socket.io';
import dotenv from 'dotenv';
import app from './app.js';
import connectDB from './config/db.js';
import CloudResource from './models/CloudResource.js';
import { startScheduler } from './scheduler/awsSync.js';
import CloudMetric from './models/CloudMetric.js';
import BillingReport from './models/BillingReport.js';

import User from './models/User.js';
import AwsAccount from './models/AwsAccount.js';
import Alert from './models/Alert.js';
import ActivityLog from './models/ActivityLog.js';
import Notification from './models/Notification.js';

dotenv.config();

const PORT = process.env.PORT || 5000;

// Removed duplicate connection

const server = http.createServer(app);

// Initialize Socket.io
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

io.on('connection', (socket) => {
  console.log(`Socket client connected: ${socket.id}`);
  
  socket.on('disconnect', () => {
    console.log(`Socket client disconnected: ${socket.id}`);
  });
});

// Connect to database, sync, then start server and scheduler
connectDB().then(() => {
  server.listen(PORT, () => {
    console.log(`Express API Server listening on port ${PORT}`);
    // Start background syncing
    startScheduler();
  });
}).catch(err => {
  console.error('Failed to initialize application:', err);
});
