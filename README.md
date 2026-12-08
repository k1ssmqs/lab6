# lab6: сервіс скорочення посилань

Express.js 5 + PostgreSQL у Docker. API описано у файлі `openapi.yaml`.

## Запуск з нуля

Потрібні встановлені Docker Desktop та Git.

```bash
git clone https://github.com/k1ssmqs/lab6.git
cd lab6
cp .env.sample .env        # на Windows: copy .env.sample .env
docker compose up --build
```

Перевірка:

- health check: http://localhost:8080/api/health (очікувана відповідь `{"status":"ok"}`)

Зупинка без видалення даних: `docker compose down`.
Повне видалення даних: `docker compose down --volumes`.
