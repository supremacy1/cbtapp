const router = require('express').Router();
const db = require('../db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

router.post('/register', async(req,res)=>{
  const {name,email,password}=req.body;
  const hash = await bcrypt.hash(password,10);
  db.query(
    "INSERT INTO users(name,email,password) VALUES(?,?,?)",
    [name,email,hash],
    ()=>res.json({success:true})
  );
});

router.post('/login',(req,res)=>{
  const {email,password}=req.body;
  db.query("SELECT * FROM users WHERE email=?",[email], async(_,r)=>{
    if(!r.length) return res.sendStatus(401);
    const ok = await bcrypt.compare(password,r[0].password);
    if(!ok) return res.sendStatus(401);
    const token = jwt.sign({id:r[0].id},process.env.JWT_SECRET);
    res.json({token});
  });
});

module.exports = router;
