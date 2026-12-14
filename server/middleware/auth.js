const jwt = require('jsonwebtoken');

module.exports = (req,res,next)=>{
  const authorization = req.headers.authorization;
  const token = authorization && authorization.replace(/^Bearer\s+/i, '');
  if(!token) return res.sendStatus(401);
  try{
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  }catch{
    res.sendStatus(401);
  }
};
