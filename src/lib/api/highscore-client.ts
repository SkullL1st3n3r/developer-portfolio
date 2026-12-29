import type { PongHighscore, BreakoutHighscore, Difficulty } from "./types";

export async function getHighscores(difficulty: Difficulty): Promise<PongHighscore[]> {
    const response = await fetch(`/api/highscores?difficulty=${encodeURIComponent(difficulty)}`);

    if (!response.ok) {
        throw new Error("Highscores konnten nicht geladen werden.");
    }

    return await response.json();
}

export async function submitHighscore(
    highscore: PongHighscore,
    sessionId:string
) {
    
    const response = await fetch("/api/highscores",{
        method : "POST",
        headers : {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            highscore,
            sessionId}
        )
    });
    if (!response.ok) {
        const error = await response.text();
        console.error("API-Fehler:", response.status, error);
        throw new Error("Highscore konnte nicht übertragen werden.");
    }
    return await response.json();
}

export async function createHighscoreSession(
    player: string,
    difficulty: Difficulty
): Promise<string> {
    const response = await fetch("/api/highscores/session", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ player, difficulty })
    });

    if (!response.ok) {
        throw new Error("Spielsession konnte nicht erstellt werden.");
    }

    const data: { sessionId: string } = await response.json();

    return data.sessionId;
}

export async function createBreakoutSession(
    player: string
): Promise<string> {
    const response = await fetch("/api/highscores/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            game: "breakout",
            player
        })
    });

    if (!response.ok) {
        throw new Error("Breakout-Spielsession konnte nicht erstellt werden.");
    }

    const data: { sessionId: string } = await response.json();
    return data.sessionId;
}

export async function submitBreakoutHighscore(
    highscore: BreakoutHighscore,
    sessionId: string
) {
    const response = await fetch("/api/highscores", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            game: "breakout",
            highscore,
            sessionId
        })
    });

    if (!response.ok) {
        throw new Error("Breakout-Highscore konnte nicht übertragen werden.");
    }

    return await response.json();
}

export async function getBreakoutHighscores(): Promise<BreakoutHighscore[]> {
    const response = await fetch("/api/highscores?game=breakout");

    if (!response.ok) {
        throw new Error("Breakout-Highscores konnten nicht geladen werden.");
    }

    return await response.json();
}