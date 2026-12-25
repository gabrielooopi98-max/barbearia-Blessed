import { DatabaseSync } from 'node:sqlite'
import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..')

export function abrirBanco(arquivo = process.env.DB_PATH || resolve(raiz, 'data', 'agenda.db')) {
  if (arquivo !== ':memory:') mkdirSync(dirname(arquivo), { recursive: true })
  const banco = new DatabaseSync(arquivo)
  banco.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA busy_timeout = 3000;

    CREATE TABLE IF NOT EXISTS bookings (
      id          TEXT PRIMARY KEY,
      code        TEXT NOT NULL UNIQUE,
      token       TEXT NOT NULL,
      services    TEXT NOT NULL,          -- JSON array de ids
      pro_id      TEXT NOT NULL,
      date        TEXT NOT NULL,          -- AAAA-MM-DD
      start_min   INTEGER NOT NULL,
      end_min     INTEGER NOT NULL,
      price       INTEGER,                -- NULL = sem valor oficial
      name        TEXT NOT NULL,
      phone       TEXT NOT NULL,          -- só dígitos, com DDD
      note        TEXT NOT NULL DEFAULT '',
      status      TEXT NOT NULL DEFAULT 'confirmed', -- confirmed | done | no_show | cancelled
      source      TEXT NOT NULL DEFAULT 'online',    -- online | balcao
      created_at  TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at  TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_bookings_date ON bookings(date, status);
    CREATE INDEX IF NOT EXISTS idx_bookings_phone ON bookings(phone, date);

    CREATE TABLE IF NOT EXISTS blocks (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      pro_id      TEXT,                   -- NULL = salão inteiro
      date        TEXT NOT NULL,
      start_min   INTEGER NOT NULL,
      end_min     INTEGER NOT NULL,
      reason      TEXT NOT NULL DEFAULT '',
      created_at  TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_blocks_date ON blocks(date);
  `)
  return banco
}
