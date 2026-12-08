const fs = require('fs');
const path = require('path');
const { parse } = require('yaml');
const swaggerUi = require('swagger-ui-express');

// Swagger UI будується з того самого файлу openapi.yaml, який читається під час запуску.
// Специфікація не дублюється в коді чи коментарях.
const specPath = path.join(__dirname, '..', 'openapi.yaml');
const spec = parse(fs.readFileSync(specPath, 'utf8'));

module.exports = {
  serve: swaggerUi.serve,
  setup: swaggerUi.setup(spec),
};
