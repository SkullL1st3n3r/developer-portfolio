import {isHighscoreSubmission, 
    isBreakoutHighscoreSubmission} from "@/lib/api/validators";
import { getHighscores,
         processHighscore,
         getBreakoutHighscores,
         processBreakoutHighscore } from "@/lib/api/highscore-service";
import { readBoundedJson } from "@/lib/api/read-json";
import { checkRateLimit } from "@/lib/api/rate-limit";
import { getPongSession, consumePongSession } from "@/lib/api/pong-session";
import {getBreakoutSession, consumeBreakoutSession } from "@/lib/api/breakout-session";

export async function GET(request: Request) {
    const searchParams = new URL(request.url).searchParams;
    const game = searchParams.get("game");

    // Breakout Highscores
    if (game === "breakout") {
        return Response.json(getBreakoutHighscores());
    }

    // Pong Highscores (default for backwards compatibility)
    if (game !== null && game !== "pong") {
        return Response.json(
            { error: "Invalid game" },
            { status: 400 }
        );
    }

    const difficulty = searchParams.get("difficulty");

    if (
        difficulty !== "easy" &&
        difficulty !== "normal" &&
        difficulty !== "hard"
    ) {
        return Response.json(
            { error: "Invalid difficulty" },
            { status: 400 }
        );
    }

    return Response.json(getHighscores(difficulty));
}


export async function POST(request: Request) {
    const rateLimit = checkRateLimit(request, {
        limit: 10,
        windowMs: 60 * 1000,
        scope: "highscores"
    });

    if (!rateLimit.allowed) {
        return Response.json(
            { error: "Too many requests. Please try again later." },
            {
                status: 429,
                headers: {
                    "Retry-After": String(rateLimit.retryAfter)
                }
            }
        );
    }

    const parsed = await readBoundedJson(request, 1024);

    if (!parsed.success) {
        return Response.json(
            { error: parsed.error },
            { status: parsed.status }
        );
    }

    // Breakout
    if (isBreakoutHighscoreSubmission(parsed.data)) {
        const { highscore, sessionId } = parsed.data;

        const session = getBreakoutSession(sessionId);

        if (!session || session.player !== highscore.player) {
            return Response.json(
                { error: "Invalid or expired game session" },
                { status: 403 }
            );
        }

        if (!consumeBreakoutSession(sessionId)) {
            return Response.json(
                { error: "Game session limit reached" },
                { status: 403 }
            );
        }

        const result = processBreakoutHighscore(highscore);

        return Response.json({
            received: true,
            data: result
        });
    }

    // Pong
    if (isHighscoreSubmission(parsed.data)) {
        const { highscore, sessionId } = parsed.data;

        const session = getPongSession(sessionId);

        if (
            !session ||
            session.player !== highscore.player ||
            session.difficulty !== highscore.difficulty
        ) {
            return Response.json(
                { error: "Invalid or expired game session" },
                { status: 403 }
            );
        }

        if (!consumePongSession(sessionId)) {
            return Response.json(
                { error: "Game session limit reached" },
                { status: 403 }
            );
        }

        const result = processHighscore(highscore);

        return Response.json({
            received: true,
            data: result
        });
    }

    return Response.json(
        { error: "Invalid highscore data" },
        { status: 400 }
    );
}