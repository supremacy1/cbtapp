require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/auth',require('./routes/auth'));
app.use('/api/exams',require('./routes/exams'));
app.use('/api/unlock',require('./routes/unlock'));

app.listen(5000,()=>console.log('Backend running'));
