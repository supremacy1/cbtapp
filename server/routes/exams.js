const router = require('express').Router();
const db = require('../db');
const auth = require('../middleware/auth');

router.get('/',auth,(req,res)=>{
  db.query("SELECT * FROM exams",(e,r)=>res.json(r));
});

router.get('/:id/start',auth,(req,res)=>{
  db.query(`
    SELECT q.id,q.question,o.id option_id,o.option_text
    FROM questions q JOIN options o ON q.id=o.question_id
    WHERE q.exam_id=? ORDER BY RAND()
  `,[req.params.id],(_,r)=>res.json(r));
});

router.post('/:id/submit',auth,(req,res)=>{
  const answers = Object.values(req.body.answers);
  db.query(
    "SELECT * FROM options WHERE id IN (?) AND is_correct=1",
    [answers],
    (_,r)=>{
      const score=r.length;
      db.query(
        "INSERT INTO results(user_id,exam_id,score,total) VALUES(?,?,?,?)",
        [req.user.id,req.params.id,score,answers.length]
      );
      res.json({score,total:answers.length});
    }
  );
});

module.exports = router;
