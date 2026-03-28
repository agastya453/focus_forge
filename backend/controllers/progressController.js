const pool = require('../config/db');

// GET /api/progress
// Returns goal vs actual hours for each subject
const getProgress = async (req, res, next) => {
  try {
    const [goals] = await pool.execute('SELECT * FROM goals ORDER BY subject');

    // Get total logged hours per subject
    const [sessions] = await pool.execute(
      `SELECT subject, SUM(duration) as total_hours, COUNT(*) as session_count
       FROM study_sessions
       GROUP BY subject`
    );

    const sessionMap = {};
    sessions.forEach((s) => {
      sessionMap[s.subject] = {
        total_hours: parseFloat(s.total_hours) || 0,
        session_count: parseInt(s.session_count) || 0,
      };
    });

    const progress = goals.map((goal) => {
      const actual = sessionMap[goal.subject] || { total_hours: 0, session_count: 0 };
      return {
        id: goal.id,
        subject: goal.subject,
        target_hours: parseFloat(goal.target_hours),
        actual_hours: actual.total_hours,
        session_count: actual.session_count,
        target_date: goal.target_date,
        percentage: goal.target_hours > 0
          ? Math.min(100, Math.round((actual.total_hours / parseFloat(goal.target_hours)) * 100))
          : 0,
      };
    });

    res.json({
      success: true,
      data: progress,
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/weekly-summary
// Returns stats for the current week (Mon–Sun)
const getWeeklySummary = async (req, res, next) => {
  try {
    // Get current week boundaries (Monday to Sunday)
    const now = new Date();
    const dayOfWeek = now.getDay(); // 0=Sun, 1=Mon...
    const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const monday = new Date(now);
    monday.setDate(now.getDate() + mondayOffset);
    monday.setHours(0, 0, 0, 0);

    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);
    sunday.setHours(23, 59, 59, 999);

    const startDate = monday.toISOString().slice(0, 10);
    const endDate = sunday.toISOString().slice(0, 10);

    const [sessions] = await pool.execute(
      `SELECT subject, SUM(duration) as total_hours, COUNT(*) as session_count, date
       FROM study_sessions
       WHERE date >= ? AND date <= ?
       GROUP BY subject, date
       ORDER BY date`,
      [startDate, endDate]
    );

    // Aggregate totals
    let totalHours = 0;
    let totalSessions = 0;
    const subjectBreakdown = {};
    const dailyBreakdown = {};

    sessions.forEach((s) => {
      const hours = parseFloat(s.total_hours) || 0;
      const count = parseInt(s.session_count) || 0;
      totalHours += hours;
      totalSessions += count;

      if (!subjectBreakdown[s.subject]) {
        subjectBreakdown[s.subject] = { hours: 0, sessions: 0 };
      }
      subjectBreakdown[s.subject].hours += hours;
      subjectBreakdown[s.subject].sessions += count;

      const dateStr = typeof s.date === 'string' ? s.date : new Date(s.date).toISOString().slice(0, 10);
      if (!dailyBreakdown[dateStr]) {
        dailyBreakdown[dateStr] = 0;
      }
      dailyBreakdown[dateStr] += hours;
    });

    // Get total session count ever (for badges)
    const [allSessions] = await pool.execute(
      'SELECT COUNT(*) as total FROM study_sessions'
    );

    res.json({
      success: true,
      data: {
        week_start: startDate,
        week_end: endDate,
        total_hours: Math.round(totalHours * 100) / 100,
        total_sessions: totalSessions,
        all_time_sessions: parseInt(allSessions[0].total),
        subject_breakdown: subjectBreakdown,
        daily_breakdown: dailyBreakdown,
      },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getProgress, getWeeklySummary };
