import { mkdirSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import type { GeneratedMenu, PlanId, QuizAnswers, SessionRecord } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "family-menu.db");

type GlobalDb = typeof globalThis & { __familyMenuDb?: DatabaseSync };

function openDb(): DatabaseSync {
  mkdirSync(DATA_DIR, { recursive: true });
  const db = new DatabaseSync(DB_PATH);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");
  db.exec(`
    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      created_at TEXT NOT NULL,
      quiz_json TEXT,
      email TEXT,
      paid INTEGER NOT NULL DEFAULT 0,
      plan TEXT,
      subscription_status TEXT NOT NULL DEFAULT 'none',
      subscription_started_at TEXT,
      next_charge_at TEXT,
      telegram_id TEXT,
      telegram_username TEXT,
      bot_token TEXT NOT NULL,
      free_generations_used INTEGER NOT NULL DEFAULT 0,
      last_generate_at TEXT
    );
    CREATE TABLE IF NOT EXISTS menus (
      id TEXT PRIMARY KEY,
      session_id TEXT NOT NULL,
      created_at TEXT NOT NULL,
      is_current INTEGER NOT NULL DEFAULT 1,
      payload_json TEXT NOT NULL,
      FOREIGN KEY (session_id) REFERENCES sessions(id)
    );
    CREATE TABLE IF NOT EXISTS payments (
      id TEXT PRIMARY KEY,
      session_id TEXT NOT NULL,
      plan TEXT NOT NULL,
      amount INTEGER NOT NULL,
      status TEXT NOT NULL,
      email TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS shopping_checks (
      session_id TEXT NOT NULL,
      menu_id TEXT NOT NULL,
      product_id TEXT NOT NULL,
      checked INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (session_id, menu_id, product_id)
    );
    CREATE TABLE IF NOT EXISTS rate_limits (
      key TEXT PRIMARY KEY,
      window_start INTEGER NOT NULL,
      count INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_menus_session ON menus(session_id, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_sessions_telegram ON sessions(telegram_id);
    CREATE INDEX IF NOT EXISTS idx_sessions_bot_token ON sessions(bot_token);
  `);
  return db;
}

export function getDb(): DatabaseSync {
  const g = globalThis as GlobalDb;
  if (!g.__familyMenuDb) g.__familyMenuDb = openDb();
  return g.__familyMenuDb;
}

function mapSession(row: Record<string, unknown>): SessionRecord {
  return {
    id: String(row.id),
    createdAt: String(row.created_at),
    quiz: row.quiz_json ? (JSON.parse(String(row.quiz_json)) as QuizAnswers) : null,
    email: row.email ? String(row.email) : null,
    paid: Boolean(row.paid),
    plan: (row.plan as PlanId) || null,
    subscriptionStatus: (row.subscription_status as SessionRecord["subscriptionStatus"]) || "none",
    subscriptionStartedAt: row.subscription_started_at ? String(row.subscription_started_at) : null,
    nextChargeAt: row.next_charge_at ? String(row.next_charge_at) : null,
    telegramId: row.telegram_id ? String(row.telegram_id) : null,
    telegramUsername: row.telegram_username ? String(row.telegram_username) : null,
    botToken: String(row.bot_token),
    freeGenerationsUsed: Number(row.free_generations_used ?? 0),
    lastGenerateAt: row.last_generate_at ? String(row.last_generate_at) : null,
  };
}

export function createSession(): SessionRecord {
  const db = getDb();
  const id = crypto.randomUUID();
  const botToken = crypto.randomUUID().replaceAll("-", "").slice(0, 16);
  const createdAt = new Date().toISOString();
  db.prepare(
    `INSERT INTO sessions (id, created_at, bot_token) VALUES (?, ?, ?)`,
  ).run(id, createdAt, botToken);
  return getSession(id)!;
}

export function getSession(id: string): SessionRecord | null {
  const row = getDb().prepare(`SELECT * FROM sessions WHERE id = ?`).get(id) as Record<string, unknown> | undefined;
  return row ? mapSession(row) : null;
}

export function getSessionByBotToken(token: string): SessionRecord | null {
  const row = getDb().prepare(`SELECT * FROM sessions WHERE bot_token = ?`).get(token) as
    | Record<string, unknown>
    | undefined;
  return row ? mapSession(row) : null;
}

export function getSessionByTelegramId(telegramId: string): SessionRecord | null {
  const row = getDb().prepare(`SELECT * FROM sessions WHERE telegram_id = ?`).get(telegramId) as
    | Record<string, unknown>
    | undefined;
  return row ? mapSession(row) : null;
}

export function saveQuiz(sessionId: string, quiz: QuizAnswers) {
  getDb().prepare(`UPDATE sessions SET quiz_json = ? WHERE id = ?`).run(JSON.stringify(quiz), sessionId);
}

export function saveMenu(sessionId: string, menu: GeneratedMenu, makeCurrent = true) {
  const db = getDb();
  if (makeCurrent) {
    db.prepare(`UPDATE menus SET is_current = 0 WHERE session_id = ?`).run(sessionId);
  }
  db.prepare(
    `INSERT OR REPLACE INTO menus (id, session_id, created_at, is_current, payload_json) VALUES (?, ?, ?, ?, ?)`,
  ).run(menu.id, sessionId, menu.createdAt, makeCurrent ? 1 : 0, JSON.stringify(menu));
}

export function getCurrentMenu(sessionId: string): GeneratedMenu | null {
  const row = getDb()
    .prepare(`SELECT payload_json FROM menus WHERE session_id = ? AND is_current = 1 ORDER BY created_at DESC LIMIT 1`)
    .get(sessionId) as { payload_json: string } | undefined;
  return row ? (JSON.parse(row.payload_json) as GeneratedMenu) : null;
}

export function getMenuHistory(sessionId: string): GeneratedMenu[] {
  const rows = getDb()
    .prepare(`SELECT payload_json FROM menus WHERE session_id = ? ORDER BY created_at DESC LIMIT 12`)
    .all(sessionId) as { payload_json: string }[];
  return rows.map((row) => JSON.parse(row.payload_json) as GeneratedMenu);
}

export function markGenerated(sessionId: string, free: boolean) {
  const db = getDb();
  if (free) {
    db.prepare(
      `UPDATE sessions SET free_generations_used = free_generations_used + 1, last_generate_at = ? WHERE id = ?`,
    ).run(new Date().toISOString(), sessionId);
  } else {
    db.prepare(`UPDATE sessions SET last_generate_at = ? WHERE id = ?`).run(new Date().toISOString(), sessionId);
  }
}

export function savePayment(input: {
  sessionId: string;
  plan: PlanId;
  amount: number;
  status: "success" | "failed";
  email: string;
  nextChargeAt: string | null;
}) {
  const db = getDb();
  db.prepare(
    `INSERT INTO payments (id, session_id, plan, amount, status, email, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)`,
  ).run(crypto.randomUUID(), input.sessionId, input.plan, input.amount, input.status, input.email, new Date().toISOString());
  if (input.status === "success") {
    db.prepare(
      `UPDATE sessions SET paid = 1, email = ?, plan = ?, subscription_status = 'active', subscription_started_at = ?, next_charge_at = ? WHERE id = ?`,
    ).run(input.email, input.plan, new Date().toISOString(), input.nextChargeAt, input.sessionId);
  } else {
    db.prepare(`UPDATE sessions SET email = ? WHERE id = ?`).run(input.email, input.sessionId);
  }
}

export function cancelSubscription(sessionId: string) {
  getDb()
    .prepare(`UPDATE sessions SET subscription_status = 'canceled' WHERE id = ?`)
    .run(sessionId);
}

export function resumeSubscription(sessionId: string) {
  getDb()
    .prepare(`UPDATE sessions SET subscription_status = 'active', paid = 1 WHERE id = ?`)
    .run(sessionId);
}

export function bindTelegram(sessionId: string, telegramId: string, username?: string) {
  getDb()
    .prepare(`UPDATE sessions SET telegram_id = ?, telegram_username = ? WHERE id = ?`)
    .run(telegramId, username ?? null, sessionId);
}

export function getChecks(sessionId: string, menuId: string): Record<string, boolean> {
  const rows = getDb()
    .prepare(`SELECT product_id, checked FROM shopping_checks WHERE session_id = ? AND menu_id = ?`)
    .all(sessionId, menuId) as { product_id: string; checked: number }[];
  return Object.fromEntries(rows.map((row) => [row.product_id, Boolean(row.checked)]));
}

export function setCheck(sessionId: string, menuId: string, productId: string, checked: boolean) {
  getDb()
    .prepare(
      `INSERT INTO shopping_checks (session_id, menu_id, product_id, checked) VALUES (?, ?, ?, ?)
       ON CONFLICT(session_id, menu_id, product_id) DO UPDATE SET checked = excluded.checked`,
    )
    .run(sessionId, menuId, productId, checked ? 1 : 0);
}

export function hitRateLimit(key: string, limit: number, windowMs: number): boolean {
  const db = getDb();
  const now = Date.now();
  const row = db.prepare(`SELECT window_start, count FROM rate_limits WHERE key = ?`).get(key) as
    | { window_start: number; count: number }
    | undefined;
  if (!row || now - row.window_start > windowMs) {
    db.prepare(
      `INSERT INTO rate_limits (key, window_start, count) VALUES (?, ?, 1)
       ON CONFLICT(key) DO UPDATE SET window_start = excluded.window_start, count = 1`,
    ).run(key, now);
    return false;
  }
  if (row.count >= limit) return true;
  db.prepare(`UPDATE rate_limits SET count = count + 1 WHERE key = ?`).run(key);
  return false;
}

export function listPaidSessions(): SessionRecord[] {
  const rows = getDb()
    .prepare(`SELECT * FROM sessions WHERE paid = 1 AND subscription_status = 'active'`)
    .all() as Record<string, unknown>[];
  return rows.map(mapSession);
}
