require('dotenv').config();
const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();
app.use(cors());
app.use(express.json());

// Log requests to see if they reach the server
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

app.use('/api/auth',require('./routes/auth'));
app.use('/api/exams',require('./routes/exams'));
app.use('/api/leaderboard',require('./routes/leaderboard'));
app.use('/api/unlock',require('./routes/unlock'));

// Test DB Connection on Startup
db.getConnection((err, connection) => {
  if (err) {
    console.error('Error connecting to the database:', err.message);
  } else {
    console.log('Successfully connected to the database.');
    connection.release();
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT,()=>console.log(`Backend running on port ${PORT}`));
