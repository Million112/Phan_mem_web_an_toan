require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');

const userRoutes = require('./routes/users');

const app = express();
app.use(express.json());

app.use('/api/users', userRoutes);

// default simple route to list users (for quick check)
app.get('/', (req, res) => res.send('Mass Assignment Demo API'));

const PORT = process.env.PORT || 3000;
const URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/mass_assign_demo';

mongoose.connect(URI)
  .then(()=> {
    console.log('MongoDB connected');
    app.listen(PORT, ()=> console.log(`Server listening on ${PORT}`));
  })
  .catch(err => console.error('DB connect err', err));
