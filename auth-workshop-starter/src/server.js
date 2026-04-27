require('dotenv').config();

const express = require('express');
const authRouter = require('./routes/auth');
const protectedRouter = require('./routes/protected');

const app = express();

app.use(express.json());

app.use('/api/auth', authRouter);
app.use('/api/protected', protectedRouter);

app.get('/', (req, res) => {
  res.json({ status: 'ok', message: 'Auth Workshop API is running' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Auth Workshop server running on port ${PORT}`);
});
