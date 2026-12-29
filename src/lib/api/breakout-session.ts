import { randomBytes } from "crypto";

export type BreakoutSession = {
    id: string;
    player:string;
    createdAt: number;
    submissions: number;
}

const SESSION_DURATION = 30*60*1000;
const MAX_SUBMISSIONS = 20;

const sessions = new Map <string, BreakoutSession>();

export function createBreakoutSession(
    player:string
): BreakoutSession {
    cleanExpiredSessions();

    const session : BreakoutSession = {
        id: randomBytes(32).toString("hex"),
        player,
        createdAt: Date.now(),
        submissions: 0
    };

    sessions.set(session.id,session);

    return session;
}

export function getBreakoutSession(
    id:string
): BreakoutSession | undefined {
    const session = sessions.get(id);

    if (!session) {
        return undefined;
    }

    if (Date.now() - session.createdAt > SESSION_DURATION) {
        sessions.delete(id);
        return undefined;
    }

    if (session.submissions >= MAX_SUBMISSIONS) {
        sessions.delete(id);
        return undefined;
    }

    return session;
}

export function consumeBreakoutSession(
    id:string
): boolean {
    const session = getBreakoutSession(id);

    if(!session) {
        return false;
    }

    session.submissions++;

    if(session.submissions >= MAX_SUBMISSIONS) {
        sessions.delete(id);
    }
    return true;
}

function cleanExpiredSessions(): void {
    const now = Date.now();

    for (const [id, session] of sessions) {
        if (
            now - session.createdAt > SESSION_DURATION ||
            session.submissions >= MAX_SUBMISSIONS
        ) {
            sessions.delete(id);
        }
    }
}