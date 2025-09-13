const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const cron = require('node-cron');

// Import routes
const authRoutes = require('./routes/auth');
const taskRoutes = require('./routes/tasks');
const userRoutes = require('./routes/user');

// Import utilities
const { sendReminderEmails } = require('./utils/emailService');

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/user', userRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ message: 'Server is running!', timestamp: new Date().toISOString() });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'production' ? {} : err.message
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/timetable_db')
  .then(() => {
    console.log(' Connected to MongoDB successfully');
    
    // Start server
    app.listen(PORT, () => {
      console.log(` Server running on port ${PORT}`);
      console.log(` API available at http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error(' MongoDB connection error:', error);
    process.exit(1);
  });

// Schedule reminder emails (check every minute)
cron.schedule('* * * * *', async () => {
  try {
    await sendReminderEmails();
  } catch (error) {
    console.error(' Error in reminder cron job:', error);
  }
});

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n Shutting down server...');
  await mongoose.connection.close();
  console.log(' MongoDB connection closed');
  process.exit(0);
});