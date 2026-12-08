const { AppError } = require('./errors');

// Alias: 3–32 символи з латиниці, цифр, "_" та "-". Так він не конфліктує з іншими символами шляхів.
const ALIAS_PATTERN = /^[A-Za-z0-9_-]{3,32}$/;
// Зарезервовані шляхи сервера, які не можна використати як короткий код
const RESERVED_ALIASES = ['api', 'docs'];
const MAX_URL_LENGTH = 2048;

// Тіло запиту має бути JSON-об'єктом, а не рядком, масивом чи порожнім значенням
function requireBodyObject(body) {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    throw new AppError(400, 'INVALID_BODY', 'Request body must be a JSON object');
  }
  return body;
}

// Приймаємо лише абсолютні http та https адреси
function validateUrl(value) {
  if (typeof value !== 'string' || value.length === 0 || value.length > MAX_URL_LENGTH) {
    throw new AppError(400, 'INVALID_URL', `url must be a string of 1 to ${MAX_URL_LENGTH} characters`);
  }
  let parsed;
  try {
    parsed = new URL(value);
  } catch {
    throw new AppError(400, 'INVALID_URL', 'url is not a valid absolute URL');
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new AppError(400, 'INVALID_URL', 'url must start with http:// or https://');
  }
  return value;
}

// Alias необов'язковий. Якщо його немає, повертаємо null, і сервер згенерує код сам.
function validateAlias(value) {
  if (value === undefined || value === null) {
    return null;
  }
  if (typeof value !== 'string' || !ALIAS_PATTERN.test(value)) {
    throw new AppError(400, 'INVALID_ALIAS', 'alias must be 3 to 32 characters: letters, digits, "_" or "-"');
  }
  if (RESERVED_ALIASES.includes(value)) {
    throw new AppError(400, 'RESERVED_ALIAS', `alias "${value}" is reserved`);
  }
  return value;
}

module.exports = { requireBodyObject, validateUrl, validateAlias, ALIAS_PATTERN };
