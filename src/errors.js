// Помилка застосунку з HTTP-статусом і машиночитним кодом.
// Обробник помилок у server.js перетворює її на JSON-відповідь з цими полями.
class AppError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

module.exports = { AppError };
