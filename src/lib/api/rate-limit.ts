type RateLimitOptions = {
    limit: number;
    windowMs:number;
};

type RateLimitResult = {
    allowed: boolean;
    retryAfter:number;
}

type RateLimitEntry = {
    count: number;
    resetAt: number;
}

const requests = new Map<string, RateLimitEntry>();

const MAX_ENTRIES = 10_000;
let lastCleanup = 0;

function getClientIp(request: Request):string {
    const cloudflareIp = request.headers.get("cf-connecting-ip");

    if(cloudflareIp){
        return cloudflareIp;
    }

    // Lokale Entwicklung: alle Anfragen teilen sich einen Zähler.
    if (process.env.NODE_ENV !== "production") {
        return "development";
    }

    return "unknown"
}

function cleanupExpiredEntries(now: number): void {
    if (now - lastCleanup < 60_000) {
        return;
    }

    lastCleanup = now;

    for (const [key, entry] of requests) {
        if (entry.resetAt <= now) {
            requests.delete(key);
        }
    }

    while (requests.size > MAX_ENTRIES) {
        const oldestKey = requests.keys().next().value;

        if (oldestKey === undefined) break;

        requests.delete(oldestKey);
    }
}

export function checkRateLimit(
    request: Request,
    options: RateLimitOptions
): RateLimitResult {
    const now = Date.now();
    const ip = getClientIp(request);
    const key = `${ip}`;

    cleanupExpiredEntries(now);

    let entry = requests.get(key);

    if (!entry || entry.resetAt <= now) {
        entry = {
            count: 0,
            resetAt: now + options.windowMs,
        };

        requests.set(key, entry);
    }

    if (entry.count >= options.limit) {
        return {
            allowed: false,
            retryAfter: Math.max(
                1,
                Math.ceil((entry.resetAt - now) / 1000)
            ),
        };
    }

    entry.count++;

    return {
        allowed: true,
        retryAfter: 0,
    };
}