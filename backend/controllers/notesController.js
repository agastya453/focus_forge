const pool = require('../config/db');
const { AppError } = require('../middleware/errorHandler');

// POST /api/notes
const createNote = async (req, res, next) => {
  try {
    const { content } = req.body;

    if (!content || !content.trim()) {
      throw new AppError('Note content is required', 400);
    }

    const [result] = await pool.execute(
      'INSERT INTO notes (content) VALUES (?)',
      [content.trim()]
    );

    const [rows] = await pool.execute('SELECT * FROM notes WHERE id = ?', [result.insertId]);

    res.status(201).json({
      success: true,
      data: rows[0],
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/notes
const getNotes = async (req, res, next) => {
  try {
    const [rows] = await pool.execute(
      'SELECT * FROM notes ORDER BY updated_at DESC'
    );

    res.json({
      success: true,
      data: rows,
    });
  } catch (err) {
    next(err);
  }
};

// PUT /api/notes/:id
const updateNote = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { content } = req.body;

    if (!content || !content.trim()) {
      throw new AppError('Note content is required', 400);
    }

    const [existing] = await pool.execute('SELECT * FROM notes WHERE id = ?', [id]);
    if (existing.length === 0) {
      throw new AppError('Note not found', 404);
    }

    await pool.execute(
      'UPDATE notes SET content = ? WHERE id = ?',
      [content.trim(), id]
    );

    const [rows] = await pool.execute('SELECT * FROM notes WHERE id = ?', [id]);

    res.json({
      success: true,
      data: rows[0],
    });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/notes/:id
const deleteNote = async (req, res, next) => {
  try {
    const { id } = req.params;

    const [existing] = await pool.execute('SELECT * FROM notes WHERE id = ?', [id]);
    if (existing.length === 0) {
      throw new AppError('Note not found', 404);
    }

    await pool.execute('DELETE FROM notes WHERE id = ?', [id]);

    res.json({
      success: true,
      message: 'Note deleted successfully',
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { createNote, getNotes, updateNote, deleteNote };
