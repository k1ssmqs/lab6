require('dotenv').config();

const express = require('express');
const { db } = require('./db');
const { AppError } = require('./errors');
const { registerRoutes } = require('./routes');
const swagger = require('./swagger');

const app = express();
app.use(express.json());

// Health check: перевіряє, що сервер відповідає і база доступна
app.get('/api/health', async (req, res) => {
  await db.one('SELECT 1 AS ok');
  res.status(200).json({ status: 'ok' });
});

// Swagger UI має бути зареєстрований до /:code, інакше "docs" сприйметься як короткий код
app.use('/docs', swagger.serve, swagger.setup);

registerRoutes(app);

// Обробник помилок. Express 5 передає сюди і помилки, і відхилені promise з async-функцій.
app.use((err, req, res, next) => {
  if (err instanceof AppError) {
    return res.status(err.status).json({ code: err.code, message: err.message });
  }
  // Некоректний JSON у тілі запиту: цю помилку створює express.json()
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ code: 'INVALID_BODY', message: 'Request body is not valid JSON' });
  }
  console.error(err);
  res.status(500).json({ code: 'INTERNAL_ERROR', message: 'Internal server error' });
});

const port = Number(process.env.PORT || 8080);
app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});
