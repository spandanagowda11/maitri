require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const { notFound, errorHandler } = require('./middleware/errorHandler');
const { seedExercisePrograms } = require('./config/seed');

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true }));
app.use(express.json());

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/mood', require('./routes/moodRoutes'));
app.use('/api/vitals', require('./routes/vitalsRoutes'));
app.use('/api/chat', require('./routes/chatRoutes'));
app.use('/api/journal', require('./routes/journalRoutes'));
app.use('/api/exercises', require('./routes/exerciseRoutes'));
app.use('/api/exercise-logs', require('./routes/exerciseLogRoutes'));
app.use('/api/stress-relief', require('./routes/stressReliefRoutes'));
app.use('/api/reflections', require('./routes/reflectionRoutes'));
app.use('/api/dashboard', require('./routes/dashboardRoutes'));

app.get('/api/health', (req, res) => res.json({ status: 'ok', service: 'maitri' }));

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

async function start() {
  try {
    await connectDB();
    await seedExercisePrograms();
    app.listen(PORT, () => console.log(`Maitri server running on port ${PORT}`));
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
}

start();
