import type { PongHighscore, NewGuestbookEntry } from "./types";
import { games } from "../games";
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
        Number.isInteger(value.score)
    );
}
export function validateGuestbookEntry(
    value:unknown
):value is NewGuestbookEntry{
    if(typeof value !== "object" || value === null){
        return false;
    }

    if(!("name" in value)||!("message" in value)||!("favorite_game" in value)){
        return false;
    }

    return (
        typeof value.name === "string" &&
        /^[A-Za-zÄÖÜäöüß -]{1,40}$/.test(value.name.trim())&&
        value.name.trim().length >=1 &&
        typeof value.message === "string" &&
        value.message.trim().length >= 1 &&
        value.message.trim().length <= 500 &&
        (value.favorite_game === null ||
            (typeof value.favorite_game === "string" &&
            games.includes(value.favorite_game as typeof games[number])))
    );
}