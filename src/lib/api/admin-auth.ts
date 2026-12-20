import { createHash, timingSafeEqual } from "node:crypto";

export function isAdminRequest(request: Request): boolean {
    const storedHash = process.env.ADMIN_API_KEY_HASH;
    const salt = process.env.ADMIN_API_KEY_SALT;

    if (!storedHash || !salt) {
        console.error("Admin authentication is not configured.");
        return false;
    }

    const authorization = request.headers.get("authorization");

    if (!authorization?.startsWith("Bearer ")) {
        return false;
    }

    const providedKey = authorization.slice(7);

    if (!providedKey) {
        return false;
    }

    const calculatedHash = createHash("sha256")
        .update(`${salt}:${providedKey}`)
        .digest();

    const expectedHash = Buffer.from(storedHash, "hex");

    if (
        expectedHash.length !== calculatedHash.length
    ) {
        return false;
    }

    return timingSafeEqual(expectedHash, calculatedHash);
}