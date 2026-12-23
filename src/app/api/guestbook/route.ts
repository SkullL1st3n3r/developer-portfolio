import { getGuestbookEntries,addGuestbookEntry } from "@/lib/api/guestbook-service";
import {validateGuestbookEntry} from "@/lib/api/validators";
import { censorProfanity } from "../profanity-filter";
import { readBoundedJson } from "@/lib/api/read-json";
import { checkRateLimit } from "@/lib/api/rate-limit";

export async function GET() {
    const entries = getGuestbookEntries();

     const censoredEntries = entries.map(entry => ({
        ...entry,
        name: censorProfanity(entry.name),
        message: censorProfanity(entry.message),
    }));


    return Response.json(censoredEntries);
}

export async function POST(request: Request) {

    const rateLimit = checkRateLimit(request, {
        limit: 5,
        windowMs: 10 * 60 * 1000,
        scope: "guestbook"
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

    const parsed = await readBoundedJson(request, 8 * 1024);

    if (!parsed.success) {
        return Response.json(
            { error: parsed.error },
            { status: parsed.status }
        );
    }

    if (!validateGuestbookEntry(parsed.data)) {
        return Response.json(
            { error: "Invalid guestbook data" },
            { status: 400 }
        );
    }

    const result = addGuestbookEntry(parsed.data);

    return Response.json({
        received: true,
        data: result
    }, { status: 201 });
}

