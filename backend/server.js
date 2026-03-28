require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { errorHandler } = require('./middleware/errorHandler');

// Import routes
const goalsRoutes = require('./routes/goals');
const sessionsRoutes = require('./routes/sessions');
const notesRoutes = require('./routes/notes');
const progressRoutes = require('./routes/progress');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging
app.use((req, res, next) => {
  console.log(`${req.method} ${req.path}`);
  next();
});

// Routes
app.use('/api/goals', goalsRoutes);
app.use('/api/sessions', sessionsRoutes);
app.use('/api/notes', notesRoutes);
app.use('/api/progress', progressRoutes);
app.use('/api/weekly-summary', (req, res, next) => {
  // Forward to progress controller's weekly summary
  const { getWeeklySummary } = require('./controllers/progressController');
  getWeeklySummary(req, res, next);
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'FocusForge API is running 🚀' });
});

// Error handler (must be last)
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`\n🚀 FocusForge API running on http://localhost:${PORT}`);
  console.log(`📋 Health check: http://localhost:${PORT}/api/health\n`);
});
