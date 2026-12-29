import type { PongHighscore, Difficulty, BreakoutHighscore } from "./types";
import db from "../db";

export function processHighscore(
    highscore: PongHighscore
){
    const existing = db.prepare(`
        SELECT score FROM highscores
        WHERE player = ? AND difficulty = ?
        `).get(highscore.player,
            highscore.difficulty
        ) as { score: number }|undefined;

    if(!existing) {
        db.prepare(`
            INSERT INTO highscores (player, difficulty, score)
            VALUES(?, ?, ?)
            `).run(highscore.player,
                   highscore.difficulty,
                   highscore.score);
    }else if (highscore.score > existing.score) {
        db.prepare(`
            UPDATE highscores
            SET score = ?
            WHERE player = ? AND difficulty = ?
            `).run(highscore.score, 
                   highscore.player, 
                   highscore.difficulty);
    }
    
    return getHighscores(highscore.difficulty);
}

export function deleteHighscore(player: string,
                                difficulty: Difficulty
                                ):boolean {
    const result = db.prepare(`
        DELETE FROM highscores
        WHERE player = ? AND difficulty = ? 
        `).run(player, difficulty);

        return result.changes >0;
}

export function getHighscores(
    difficulty:Difficulty
    ):PongHighscore[] {
    return db.prepare(`
        SELECT player, difficulty, score 
        FROM highscores
        WHERE difficulty = ?
        ORDER BY score DESC
        `).all(difficulty) as PongHighscore[];
}

export function processBreakoutHighscore(
    highscore: BreakoutHighscore
): BreakoutHighscore[] {
    const existing = db.prepare(`
        SELECT score FROM breakout_highscores
        WHERE player = ?
    `).get(highscore.player) as { score: number } | undefined;

    if (!existing) {
        db.prepare(`
            INSERT INTO breakout_highscores (player, score)
            VALUES (?, ?)
        `).run(highscore.player, highscore.score);
    } else if (highscore.score > existing.score) {
        db.prepare(`
            UPDATE breakout_highscores
            SET score = ?
            WHERE player = ?
        `).run(highscore.score, highscore.player);
    }

    return getBreakoutHighscores();
}

export function getBreakoutHighscores(): BreakoutHighscore[] {
    return db.prepare(`
        SELECT player, score
        FROM breakout_highscores
        ORDER BY score DESC
    `).all() as BreakoutHighscore[];
}