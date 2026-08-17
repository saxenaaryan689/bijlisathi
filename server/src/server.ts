import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE'],
  },
});

import apiRoutes from './routes/api';
import demoRoutes from './routes/demo';

app.use(cors());
app.use(express.json());

app.use('/api', apiRoutes);
app.use('/api/demo', demoRoutes);

const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/bijlisathi';

// Socket.io integration
io.on('connection', (socket) => {
  console.log(`Socket connected: ${socket.id}`);
  
  socket.on('disconnect', () => {
    console.log(`Socket disconnected: ${socket.id}`);
  });
});

// Database and server startup
import { MongoMemoryServer } from 'mongodb-memory-server';
import { seedDatabase } from '../data/demo/seed';

const startServer = async () => {
  try {
    // Attempt standard connection
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to standard MongoDB');
  } catch (err) {
    console.error('Failed to connect to local MongoDB. Falling back to in-memory database...');
    try {
      const mongoServer = await MongoMemoryServer.create();
      const memoryUri = mongoServer.getUri();
      await mongoose.connect(memoryUri);
      console.log('Connected to in-memory MongoDB at:', memoryUri);
      
      // Inject seed data automatically
      console.log('Seeding in-memory database...');
      await seedDatabase(true);
    } catch (memErr) {
      console.error('CRITICAL: Failed to start in-memory database', memErr);
      process.exit(1);
    }
  }

  server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();
