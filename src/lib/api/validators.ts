import type { PongHighscore, NewGuestbookEntry } from "./types";
import { games } from "../games";
import { Difficulty } from "./types";
function hasExactKeys(
    value: object,
    expectedKeys: readonly string[]
): boolean {
    const keys = Object.keys(value);

    return (
        keys.length === expectedKeys.length &&
        expectedKeys.every(key =>
            Object.prototype.hasOwnProperty.call(value, key)
        )
    );
}

export function isPongHighscore(
    value:unknown
):value is PongHighscore{
    
    if(typeof value !== "object" || value === null){
        return false;
    }

    if (!hasExactKeys(value, ["player", "difficulty", "score"])) {
        return false;
    }


    if(!("player" in value)||!("score" in value)||!("difficulty" in value)){
        return false;
    }

    return (
        typeof value.player === "string" &&
        /^[A-Z]{3}$/.test(value.player)&&

        (
            value.difficulty === "easy" ||
            value.difficulty === "normal" ||
            value.difficulty === "hard"
        ) &&

        typeof value.score === "number" &&
        Number.isInteger(value.score) &&
        value.score >= 0 &&
        value.score <= 99
    );
}

export function validateGuestbookEntry(
    value:unknown
):value is NewGuestbookEntry{
    if(typeof value !== "object" || value === null){
        return false;
    }

    if (!hasExactKeys(value, [
        "name",
        "message",
        "favorite_game"
    ])) {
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

export function isSessionRequest(
    value: unknown
):value is  {player:string; difficulty: Difficulty} {
    if(typeof value !== "object"|| value == null){
        return false;
    }

    const data = value as Record<string, unknown>;
    const keys = Object.keys(data);

    return (keys.length === 2 &&
        keys.includes("player") &&
        keys.includes("difficulty") &&
        typeof data.player ==="string" &&
        /^[A-Z]{3}$/.test(data.player) &&
        (
            data.difficulty ==="easy" ||
            data.difficulty ==="normal" ||
            data.difficulty ==="hard"
        )
    );

}
export function isHighscoreSubmission(
    value: unknown
): value is { highscore: PongHighscore; sessionId: string } {
    if (typeof value !== "object" || value === null) {
        return false;
    }

    if (!hasExactKeys(value, ["highscore", "sessionId"])) {
        return false;
    }

    if (!("highscore" in value) || !("sessionId" in value)) {
        return false;
    }

    return (
        isPongHighscore(value.highscore) &&
        typeof value.sessionId === "string" &&
        /^[a-f0-9]{64}$/.test(value.sessionId)
    );
}