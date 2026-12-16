import type { GuestbookEntry } from "./types";
import db from "../db";

export function getGuestbookEntries(){
    return db.prepare(`
        SELECT id, name, message, favorite_game, created_at
        FROM guestbook
        ORDER BY created_at DESC
    `).all() as GuestbookEntry[];
}

export function addGuestbookEntry(
    entry:Omit<GuestbookEntry,"id"|"created_at">
){
    const result=db.prepare(`
        INSERT INTO guestbook (name, message, favorite_game)
        VALUES (?, ?, ?)
        `).run(
            entry.name,
            entry.message,
            entry.favorite_game
        );

        return  db.prepare(`
                    SELECT id, name, message, favorite_game, created_at
                    FROM guestbook
                    WHERE id = ?
                `).get(result.lastInsertRowid) as GuestbookEntry;
}