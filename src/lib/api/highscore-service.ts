import type { PongHighscore } from "./types";
import db from "../db";

export function processHighscore(
    highscore: PongHighscore
){
    const existing = db.prepare(`
        SELECT score FROM highscores
        WHERE player = ?
        `).get(highscore.player)as { score: number }|undefined;

    if(!existing) {
        db.prepare(`
            INSERT INTO highscores (player, score)
            VALUES(?, ?)
            `).run(highscore.player, highscore.score);
    }else if (highscore.score > existing.score) {
        db.prepare(`
            UPDATE highscores
            SET score = ?
            WHERE player = ?
            `).run(highscore.score, highscore.player)
    }
    
    return getHighscores();
}

export function deleteHighscore(player: string):boolean {
    const result = db.prepare(`
        DELETE FROM highscores
        WHERE player = ?
        `).run(player);

        return result.changes >0;
}

export function getHighscores() {
    return db.prepare(`
        SELECT player, score FROM highscores
        ORDER BY score DESC
        `).all() as PongHighscore[];
}