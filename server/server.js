const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const config = require('./config');
const { seedAdmin } = require('./scripts/seedAdmin');
const app = express();

app.use(cors());
app.use(express.json());

mongoose.connect(config.MONGODB_URI)
  .then(async () => {
    console.log('Connected to MongoDB');
    // Seed admin user on startup
    await seedAdmin();
  })
  .catch(err => console.error('MongoDB connection error:', err));

app.use('/api/auth', require('./routes/auth'));
app.use('/api/documents', require('./routes/documents'));
app.use('/api/search', require('./routes/search'));
app.use('/api/ai', require('./routes/ai'));

app.get('/', (req, res) => {
  res.json({ message: 'Welcome to Knowledge Hub API' });
});

app.get('/api/test', (req, res) => {
  res.json({ message: 'Backend is working!' });
});

app.listen(config.PORT, () => {
  console.log(`Server is running on port ${config.PORT}`);
});
