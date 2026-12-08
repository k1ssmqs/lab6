const { randomInt } = require('crypto');
const { db } = require('./db');
const { AppError } = require('./errors');

// Код PostgreSQL для порушення унікальності (UNIQUE / PRIMARY KEY)
const UNIQUE_VIOLATION = '23505';

const CODE_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
const CODE_LENGTH = 6;
const MAX_GENERATION_ATTEMPTS = 5;

// Криптографічно безпечний випадковий код. Зіткнення перевіряє PRIMARY KEY у базі.
function generateCode() {
  let code = '';
  for (let i = 0; i < CODE_LENGTH; i++) {
    code += CODE_ALPHABET[randomInt(CODE_ALPHABET.length)];
  }
  return code;
}

// Перетворюємо рядок таблиці на об'єкт для відповіді API
function toLink(row) {
  return {
    code: row.code,
    originalUrl: row.original_url,
    createdAt: row.created_at.toISOString(),
    clicks: row.clicks,
  };
}

function notFound(code) {
  return new AppError(404, 'NOT_FOUND', `Link "${code}" not found`);
}

async function createLink(originalUrl, alias) {
  const insert = 'INSERT INTO links (code, original_url) VALUES ($1, $2) RETURNING *';

  // Власний alias: якщо він зайнятий, повертаємо 409 і не повторюємо спробу
  if (alias) {
    try {
      return toLink(await db.one(insert, [alias, originalUrl]));
    } catch (err) {
      if (err.code === UNIQUE_VIOLATION) {
        throw new AppError(409, 'ALIAS_TAKEN', `Alias "${alias}" is already taken`);
      }
      throw err;
    }
  }

  // Згенерований код: якщо випадково зійшовся з існуючим, пробуємо інший
  for (let attempt = 1; attempt <= MAX_GENERATION_ATTEMPTS; attempt++) {
    try {
      return toLink(await db.one(insert, [generateCode(), originalUrl]));
    } catch (err) {
      if (err.code !== UNIQUE_VIOLATION) {
        throw err;
      }
    }
  }
  throw new Error('Could not generate a unique code');
}

async function listLinks() {
  const rows = await db.any('SELECT * FROM links ORDER BY created_at DESC');
  return rows.map(toLink);
}

async function getLink(code) {
  const row = await db.oneOrNone('SELECT * FROM links WHERE code = $1', [code]);
  if (!row) {
    throw notFound(code);
  }
  return toLink(row);
}

async function updateLink(code, originalUrl) {
  const row = await db.oneOrNone(
    'UPDATE links SET original_url = $2 WHERE code = $1 RETURNING *',
    [code, originalUrl]
  );
  if (!row) {
    throw notFound(code);
  }
  return toLink(row);
}

async function deleteLink(code) {
  const result = await db.result('DELETE FROM links WHERE code = $1', [code]);
  if (result.rowCount === 0) {
    throw notFound(code);
  }
}

// Перехід за посиланням: лічильник збільшується в одному SQL-запиті, тому
// паралельні переходи не губляться. Повертаємо оригінальну адресу для редиректу.
async function registerClick(code) {
  const row = await db.oneOrNone(
    'UPDATE links SET clicks = clicks + 1 WHERE code = $1 RETURNING original_url',
    [code]
  );
  if (!row) {
    throw notFound(code);
  }
  return row.original_url;
}

module.exports = {
  createLink,
  listLinks,
  getLink,
  updateLink,
  deleteLink,
  registerClick,
};
