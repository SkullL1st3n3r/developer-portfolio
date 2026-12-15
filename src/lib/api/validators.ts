import type { PongHighscore } from "./types";

export function isPongHighscore(
    value:unknown
):value is PongHighscore{
    
    if(typeof value !== "object" || value === null){
        return false;
    }

    if(!("player" in value)||!("score" in value)){
        return false;
    }

    return (
        typeof value.player === "string" &&
        /^[A-Z]{3}$/.test(value.player)&&
        typeof value.score === "number" &&
        value.score >= 0 &&
        Number.isInteger(value.score)
    );
}