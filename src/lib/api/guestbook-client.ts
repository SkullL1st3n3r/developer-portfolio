import type { GuestbookEntry, NewGuestbookEntry } from "./types";

export async function getGuestbookEntries(): Promise<GuestbookEntry[]> {
    const response = await fetch("/api/guestbook");

    if (!response.ok) {
        throw new Error("Guestbook konnte nicht geladen werden.");
    }

    return await response.json();
}

export async function submitGuestbookEntry(entry: NewGuestbookEntry) {
    const response = await fetch("/api/guestbook", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(entry)
    });

    if (!response.ok) {
        const error = await response.text();
        console.error("API-Fehler:", response.status, error);
        throw new Error("Guestbook-Eintrag konnte nicht gespeichert werden.");
    }

    return await response.json();
}