import { randomBytes } from "crypto";
import type { PongSession, Difficulty } from "./types";

const SESSION_DURATION = 30*60*1000;
const MAX_SUBMISSIONS = 20;

const sessions = new Map<string,PongSession>();

export function createPongSession(
    player:string,
    difficulty:Difficulty
):PongSession {
    cleanExpiredSessions();

    const session: PongSession = {
        id:randomBytes(32).toString("hex"),
        player,
        difficulty,
        createdAt: Date.now(),
        submissions:0
    };

    sessions.set(session.id,session);

    return session;
}

export function getPongSession(
    id:string
):PongSession | undefined {
    const session = sessions.get(id);
    if(!session){
        return undefined
    }

    if(Date.now() - session.createdAt >SESSION_DURATION){
        sessions.delete(id);
        return undefined;
    }

    if(session.submissions >=MAX_SUBMISSIONS) {
        sessions.delete(id);
        return undefined;
    }

    return session;
}

export function consumePongSession(
    id:string
): boolean {
    const session = getPongSession(id);
    if (!session){
        return false;
    }

    session.submissions++;

    if(session.submissions >=MAX_SUBMISSIONS) {
        sessions.delete(id);
    }

    return true;
}

function cleanExpiredSessions(): void {
    const now = Date.now();

    for(const [id,session] of sessions){
        if(now-session.createdAt > SESSION_DURATION ||
            session.submissions >=MAX_SUBMISSIONS
        ){
            sessions.delete(id);
        }
    }
}
