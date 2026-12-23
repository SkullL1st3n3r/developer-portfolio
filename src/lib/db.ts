import Database from "better-sqlite3";
import path from "path";

const dbPath = process.env.DATABASE_PATH
    ?? path.join(process.cwd(), "data", "portfolio.db");

const db = new Database(dbPath);
db.exec(`
    CREATE TABLE IF NOT EXISTS highscores (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        player TEXT NOT NULL,
        difficulty TEXT NOT NULL
            CHECK (difficulty IN ('easy', 'normal', 'hard')),
        score INTEGER NOT NULL
    );
`);

const columns = db.prepare(`
    PRAGMA table_info(highscores)
`).all() as { name: string }[];

if (!columns.some(column => column.name === "difficulty")) {
    const migrate = db.transaction(() => {
        db.exec(`
            ALTER TABLE highscores
            ADD COLUMN difficulty TEXT NOT NULL DEFAULT 'normal'
            CHECK (difficulty IN ('easy', 'normal', 'hard'));
        `);

        db.exec(`
            DROP INDEX IF EXISTS idx_highscores_player;
        `);
    });

    migrate();
}
db.exec(`
            CREATE UNIQUE INDEX IF NOT EXISTS idx_highscores_player_difficulty
            ON highscores(player, difficulty);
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