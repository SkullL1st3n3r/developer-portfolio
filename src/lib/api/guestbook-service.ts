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

export function updateGuestbookEntry(
    id:number,
    entry: Pick<GuestbookEntry,"name"|"message"|"favorite_game">
):GuestbookEntry|undefined{
    const result = db.prepare(`
        UPDATE guestbook
        SET name = ?, message = ?, favorite_game = ?
        WHERE id = ?
        `).run(
            entry.name,
            entry.message,
            entry.favorite_game,
            id
        );

        if (result.changes === 0) {
            return db.prepare(`
                SELECT id, name, message, favorite_game, created_at
                FROM guestbook
                WHERE id = ?
            `).get(id) as GuestbookEntry | undefined;
        }

        return db.prepare(`
            SELECT id, name, message, favorite_game, created_at
            FROM guestbook
            WHERE id = ?
            `).get(id) as GuestbookEntry;
}
 export function deleteGuestbookEntry(id:number):boolean {
    const result = db.prepare(`
        DELETE FROM guestbook
        WHERE id = ?;
        `).run(id);

        return result.changes >0; 
 }