import { createPongSession } from "@/lib/api/pong-session";
import { createBreakoutSession } from "@/lib/api/breakout-session";
import { readBoundedJson } from "@/lib/api/read-json";
import { checkRateLimit } from "@/lib/api/rate-limit";
import { isSessionRequest,
         isBreakoutSessionRequest } from "@/lib/api/validators";

export async function POST(request: Request) {
    const rateLimit = checkRateLimit(request, {
        limit: 10,
        windowMs: 60 * 1000,
        scope: "highscore-sessions"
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

    const parsed = await readBoundedJson(request, 512);

    if (!parsed.success) {
        return Response.json(
            { error: parsed.error },
            { status: parsed.status }
        );
    }
    //Breakout
    if(isBreakoutSessionRequest(parsed.data)) {
        const session = createBreakoutSession(parsed.data.player);

        return Response.json({
            sessionId: session.id
        });
    }
    //Pong
    if (isSessionRequest(parsed.data)) {
        const session = createPongSession(
            parsed.data.player,
            parsed.data.difficulty
        );

        return Response.json({
            sessionId: session.id
        });
    }

    

    return Response.json(
            { error: "Invalid session data" },
            { status: 400 }
        );
}
