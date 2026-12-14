const router = require('express').Router();
const db = require('../db');
const jwt = require('jsonwebtoken');

const EXAM_TYPES = new Set(['JAMB', 'WAEC', 'Post-UTME']);

function getOptionalUserId(req) {
  const authorization = req.headers.authorization;
  if (!authorization) return null;

  const token = authorization.replace(/^Bearer\s+/i, '');
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not configured');
  }
  const user = jwt.verify(token, process.env.JWT_SECRET);
  return user.id;
}

router.get('/', async (req, res) => {
  const examType = req.query.examType || 'JAMB';
  if (!EXAM_TYPES.has(examType)) {
    return res.status(400).json({ error: 'Choose JAMB, WAEC, or Post-UTME.' });
  }

  try {
    const [exams] = await db.promise().execute(
      `SELECT e.id,e.title,e.duration,e.exam_type,COUNT(DISTINCT q.id) AS question_count
       FROM exams e
       INNER JOIN questions q ON q.exam_id=e.id AND q.status='approved'
         AND (SELECT COUNT(*) FROM options WHERE question_id=q.id)=4
         AND (SELECT COUNT(*) FROM options WHERE question_id=q.id AND is_correct=1)=1
       WHERE e.exam_type=?
       GROUP BY e.id,e.title,e.duration,e.exam_type
       HAVING COUNT(DISTINCT q.id) > 0
       ORDER BY e.title`,
      [examType],
    );
    return res.json(exams);
  } catch (error) {
    console.error('Exam list failed:', error.message);
    return res.status(500).json({ error: 'Could not load subjects.' });
  }
});

router.get('/:id/start', async (req, res) => {
  const examId = Number(req.params.id);
  const mode = req.query.mode || 'exam';
  if (!Number.isInteger(examId) || examId < 1 ||
      !['practice', 'exam'].includes(mode)) {
    return res.status(400).json({ error: 'Invalid exam or exam mode.' });
  }

  try {
    const [exams] = await db.promise().execute(
      'SELECT id,title,duration FROM exams WHERE id=?',
      [examId],
    );
    if (!exams.length) {
      return res.status(404).json({ error: 'Subject not found.' });
    }

    const limit = mode === 'practice' ? 40 : 180;
    const [rows] = await db.promise().execute(
      `SELECT q.id,q.question,q.topic,q.explanation,o.id AS option_id,o.option_text
       FROM (
         SELECT id,question,topic,explanation
         FROM questions
         WHERE exam_id=? AND status='approved'
           AND (SELECT COUNT(*) FROM options WHERE question_id=questions.id)=4
           AND (SELECT COUNT(*) FROM options WHERE question_id=questions.id AND is_correct=1)=1
         ORDER BY RAND()
         LIMIT ?
       ) q
       INNER JOIN options o ON o.question_id=q.id
       ORDER BY q.id,o.id`,
      [examId, limit],
    );

    const grouped = new Map();
    for (const row of rows) {
      if (!grouped.has(row.id)) {
        grouped.set(row.id, {
          id: row.id,
          question: row.question,
          topic: row.topic,
          options: [],
        });
      }
      grouped.get(row.id).options.push({
        id: row.option_id,
        text: row.option_text,
      });
    }

    const duration = mode === 'practice' ? 120 : Number(exams[0].duration) || 120;
    return res.json({
      title: exams[0].title,
      duration,
      questions: Array.from(grouped.values()),
    });
  } catch (error) {
    console.error('Exam start failed:', error.message);
    return res.status(500).json({ error: 'Could not start this exam.' });
  }
});

router.post('/:id/submit', async (req, res) => {
  const examId = Number(req.params.id);
  const mode = req.body.mode;
  const questionIds = req.body.questionIds;
  const answers = req.body.answers;

  if (!Number.isInteger(examId) || examId < 1 ||
      !['practice', 'exam'].includes(mode) ||
      !Array.isArray(questionIds) ||
      questionIds.length < 1 ||
      questionIds.length > (mode === 'practice' ? 40 : 180) ||
      !answers || typeof answers !== 'object' || Array.isArray(answers)) {
    return res.status(400).json({ error: 'Invalid exam submission.' });
  }

  const ids = questionIds.map(Number);
  if (ids.some(id => !Number.isInteger(id) || id < 1) ||
      new Set(ids).size !== ids.length) {
    return res.status(400).json({ error: 'Question list is invalid.' });
  }

  const answerIds = new Map();
  for (const [questionId, optionId] of Object.entries(answers)) {
    const qid = Number(questionId);
    const oid = Number(optionId);
    if (!ids.includes(qid) || !Number.isInteger(oid) || oid < 1) {
      return res.status(400).json({ error: 'One or more answers are invalid.' });
    }
    answerIds.set(qid, oid);
  }

  let userId;
  try {
    userId = getOptionalUserId(req);
  } catch (error) {
    return res.status(401).json({ error: 'Please log in again before submitting.' });
  }

  try {
    const [counts] = await db.promise().execute(
      `SELECT COUNT(*) AS count
       FROM questions
       WHERE exam_id=? AND status='approved'
         AND (SELECT COUNT(*) FROM options WHERE question_id=questions.id)=4
         AND (SELECT COUNT(*) FROM options WHERE question_id=questions.id AND is_correct=1)=1`,
      [examId],
    );
    const expectedCount = Math.min(
      Number(counts[0].count),
      mode === 'practice' ? 40 : 180,
    );
    if (!expectedCount || ids.length !== expectedCount) {
      return res.status(400).json({ error: 'The question set has changed. Restart the exam.' });
    }

    const [rows] = await db.promise().query(
      `SELECT q.id,q.question,q.explanation,o.id AS option_id,
              o.option_text,o.is_correct
       FROM questions q
       INNER JOIN options o ON o.question_id=q.id
       WHERE q.exam_id=? AND q.status='approved' AND q.id IN (?)
         AND (SELECT COUNT(*) FROM options WHERE question_id=q.id)=4
         AND (SELECT COUNT(*) FROM options WHERE question_id=q.id AND is_correct=1)=1
       ORDER BY q.id,o.id`,
      [examId, ids],
    );
    const questions = new Map();
    for (const row of rows) {
      if (!questions.has(row.id)) {
        questions.set(row.id, {
          id: row.id,
          question: row.question,
          explanation: row.explanation,
          options: [],
        });
      }
      questions.get(row.id).options.push({
        id: row.option_id,
        text: row.option_text,
        correct: Boolean(row.is_correct),
      });
    }
    if (questions.size !== ids.length) {
      return res.status(400).json({ error: 'Some questions are no longer available.' });
    }

    let score = 0;
    const review = ids.map(id => {
      const question = questions.get(id);
      const selectedOptionId = answerIds.get(id) || null;
      const selectedOption = question.options.find(option => option.id === selectedOptionId);
      const correctOption = question.options.find(option => option.correct);
      if (selectedOption && selectedOption.correct) score += 1;
      return {
        id: question.id,
        question: question.question,
        explanation: question.explanation,
        options: question.options.map(({ id: optionId, text }) => ({
          id: optionId,
          text,
        })),
        selectedOptionId,
        correctOptionId: correctOption ? correctOption.id : null,
      };
    });

    if (userId) {
      await db.promise().execute(
        'INSERT INTO exam_attempts(user_id,exam_id,mode,score,total) VALUES(?,?,?,?,?)',
        [userId, examId, mode, score, ids.length],
      );
    }

    return res.json({
      score,
      total: ids.length,
      percentage: Math.round((score / ids.length) * 100),
      review,
    });
  } catch (error) {
    console.error('Exam submission failed:', error.message);
    return res.status(500).json({ error: 'Could not submit this exam.' });
  }
});

module.exports = router;
