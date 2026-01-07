const router = require('express').Router();
const db = require('../db');
const auth = require('../middleware/auth');

router.get('/can-unlock/:examId',auth,(req,res)=>{
  db.query(`
    SELECT COUNT(*) c FROM rewarded_unlocks
    WHERE user_id=? AND unlock_date=CURDATE()
  `,[req.user.id],(_,r)=>{
    res.json({allowed:r[0].c < 3});
  });
});

router.post('/unlock',auth,(req,res)=>{
  db.query(
    "INSERT INTO rewarded_unlocks(user_id,exam_id,unlock_date) VALUES(?,?,CURDATE())",
    [req.user.id,req.body.examId],
    ()=>res.json({unlocked:true})
  );
});

module.exports = router;
