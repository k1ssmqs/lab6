-- Початкова структура бази. Виконується один раз, коли volume порожній.
-- Для змін структури в уже створеній базі потрібна окрема міграція (див. звіт).

CREATE TABLE IF NOT EXISTS links (
  code          VARCHAR(32) PRIMARY KEY,
  original_url  TEXT        NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  clicks        INTEGER     NOT NULL DEFAULT 0
);
