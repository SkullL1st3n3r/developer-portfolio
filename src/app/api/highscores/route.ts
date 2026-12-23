import {isPongHighscore} from "@/lib/api/validators";
import {getHighscores, processHighscore } from "@/lib/api/highscore-service";
import { readBoundedJson } from "@/lib/api/read-json";
import { checkRateLimit } from "@/lib/api/rate-limit";

export async function GET(request: Request){
    const difficulty = new URL(request.url).searchParams.get("difficulty");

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
    const highscores = getHighscores(difficulty);

    return Response.json(highscores);
}

export async function POST(request: Request) {

    const rateLimit = checkRateLimit(request, {
        limit: 10,
        windowMs: 60 * 1000,
        scope:"highscores"
    });

    if (!rateLimit.allowed) {
        return Response.json(
                { error: "Too many requests. Please try again later." },
                {
                    status: 429,
                    headers: {
                        "Retry-After": String(rateLimit.retryAfter),
                    },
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

    if (!isPongHighscore(parsed.data)) {
        return Response.json(
            { error: "Invalid highscore data" },
            { status: 400 }
        );
    }

    const result = processHighscore(parsed.data);

    return Response.json({
        received: true,
        data: result
    });
}