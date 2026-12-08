require('dotenv').config();

const express = require('express');
const { db } = require('./db');

const app = express();
app.use(express.json());

// Health check: перевіряє, що сервер відповідає і база доступна
app.get('/api/health', async (req, res) => {
  await db.one('SELECT 1 AS ok');
  res.status(200).json({ status: 'ok' });
});

// Обробник помилок: Express 5 передає сюди і відхилені promise з async-функцій
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ code: 'INTERNAL_ERROR', message: 'Internal server error' });
});

const port = Number(process.env.PORT || 8080);
app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});
