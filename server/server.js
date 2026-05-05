const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();

// ─── Middleware ───────────────────────────────
app.use(cors());                          // Allow frontend to connect
app.use(express.json());                  // Parse incoming JSON requests

// ─── Routes (we'll add these soon) ───────────
app.use('/api/auth', require('./routes/auth'));
app.use('/api/projects', require('./routes/projects'));
app.use('/api/tasks', require('./routes/tasks'));

// ─── Health check ─────────────────────────────
app.get('/', (req, res) => {
  res.json({ message: 'Task Manager API is running' });
});

// ─── Connect to MongoDB then start server ─────
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('✅ MongoDB Connected');
    app.listen(process.env.PORT, () => {
      console.log(`🚀 Server running on port ${process.env.PORT}`);
    });
  })
  .catch((err) => {
    console.error('❌ MongoDB connection failed:', err.message);
    process.exit(1);
  });