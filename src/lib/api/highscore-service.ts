import type { PongHighscore } from "./types";
const highscores: PongHighscore[] = [
    { player: "KON", score: 15 },
    { player: "MAX", score: 8 },
    { player: "CPU", score: 5 }
];

export function processHighscore(
    highscore: PongHighscore
){
    const index = highscores.findIndex(
        entry => entry.player === highscore.player
    );

    if (index === -1) {
        highscores.push(highscore);
    } else {
        if (highscore.score > highscores[index].score) {
            highscores[index].score = highscore.score;
        }
    }

    highscores.sort((a, b) => b.score - a.score);

    return highscores;
}

export function getHighscores() {
    return highscores;
}