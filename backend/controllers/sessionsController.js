const pool = require('../config/db');
const { AppError } = require('../middleware/errorHandler');

// POST /api/sessions
const createSession = async (req, res, next) => {
  try {
    const { subject, duration, notes, date } = req.body;

    if (!subject || !duration || !date) {
      throw new AppError('Subject, duration, and date are required', 400);
    }

    // Upsert subject
    await pool.execute(
      'INSERT IGNORE INTO subjects (name) VALUES (?)',
      [subject]
    );

    const [result] = await pool.execute(
      'INSERT INTO study_sessions (subject, duration, notes, date) VALUES (?, ?, ?, ?)',
      [subject, duration, notes || null, date]
    );

    const [rows] = await pool.execute('SELECT * FROM study_sessions WHERE id = ?', [result.insertId]);

    res.status(201).json({
      success: true,
      data: rows[0],
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/sessions
const getSessions = async (req, res, next) => {
  try {
    const { date } = req.query;
    let query = 'SELECT * FROM study_sessions';
    const params = [];

    if (date) {
      query += ' WHERE date = ?';
      params.push(date);
    }

    query += ' ORDER BY date DESC, created_at DESC';

    const [rows] = await pool.execute(query, params);

    res.json({
      success: true,
      data: rows,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { createSession, getSessions };
