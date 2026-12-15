import { PongHighscore } from "./types";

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