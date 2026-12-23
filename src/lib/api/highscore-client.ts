import { PongHighscore, Difficulty } from "./types";

export async function getHighscores(difficulty: Difficulty): Promise<PongHighscore[]> {
    const response = await fetch(`/api/highscores?difficulty=${encodeURIComponent(difficulty)}`);

    if (!response.ok) {
        throw new Error("Highscores konnten nicht geladen werden.");
    }

    return await response.json();
}

export async function submitHighscore(highscore: PongHighscore) {
    
    const response = await fetch("/api/highscores",{
        method : "POST",
        headers : {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(highscore)
    });
    if (!response.ok) {
    const error = await response.text();
    console.error("API-Fehler:", response.status, error);
    throw new Error("Highscore konnte nicht übertragen werden.");
}
    return await response.json();
}