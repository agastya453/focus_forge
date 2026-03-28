const pool = require('../config/db');
const { AppError } = require('../middleware/errorHandler');

// POST /api/goals
const createGoal = async (req, res, next) => {
  try {
    const { subject, target_hours, target_date } = req.body;

    if (!subject || !target_hours || !target_date) {
      throw new AppError('Subject, target_hours, and target_date are required', 400);
    }

    // Upsert subject into subjects table
    await pool.execute(
      'INSERT IGNORE INTO subjects (name) VALUES (?)',
      [subject]
    );

    const [result] = await pool.execute(
      'INSERT INTO goals (subject, target_hours, target_date) VALUES (?, ?, ?)',
      [subject, target_hours, target_date]
    );

    const [rows] = await pool.execute('SELECT * FROM goals WHERE id = ?', [result.insertId]);

    res.status(201).json({
      success: true,
      data: rows[0],
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/goals
const getGoals = async (req, res, next) => {
  try {
    const [rows] = await pool.execute(
      'SELECT * FROM goals ORDER BY created_at DESC'
    );

    res.json({
      success: true,
      data: rows,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { createGoal, getGoals };
