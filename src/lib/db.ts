import Database from "better-sqlite3";
import path from "path";

const dbPath = process.env.DATABASE_PATH
    ?? path.join(process.cwd(), "data", "portfolio.db");

const db = new Database(dbPath);

db.exec(`
    CREATE TABLE IF NOT EXISTS highscores(
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    player TEXT NOT NULL,
    score INTEGER NOT NULL
    );
`);

db.exec(`
    CREATE UNIQUE INDEX IF NOT EXISTS idx_highscores_player
    ON highscores(player);
`);

db.exec(`
    CREATE TABLE IF NOT EXISTS guestbook (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            message TEXT NOT NULL,
            favorite_game TEXT,
            created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            );
        `);

export default db;