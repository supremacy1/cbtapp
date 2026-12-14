const router = require('express').Router();
const db = require('../db');

router.get('/weekly', async (req, res) => {
  try {
    const [rows] = await db.promise().query(
      `SELECT u.name,
              SUM(a.score) AS total_score,
              SUM(a.total) AS total_questions,
              COUNT(*) AS exams_taken,
              ROUND(100 * SUM(a.score) / NULLIF(SUM(a.total), 0), 1) AS accuracy
       FROM exam_attempts a
       INNER JOIN users u ON u.id=a.user_id
       WHERE a.created_at >= DATE_SUB(CURDATE(), INTERVAL WEEKDAY(CURDATE()) DAY)
       GROUP BY u.id,u.name
       ORDER BY accuracy DESC,total_score DESC,exams_taken DESC
       LIMIT 10`,
    );
    return res.json(rows);
  } catch (error) {
    console.error('Leaderboard lookup failed:', error.message);
    return res.status(500).json({ error: 'Could not load the weekly leaderboard.' });
  }
});

module.exports = router;
