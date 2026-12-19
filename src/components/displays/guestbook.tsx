import { useEffect, useState } from "react";
import { getGuestbookEntries,submitGuestbookEntry} from "@/lib/api/guestbook-client";
import type { GuestbookEntry } from "@/lib/api/types";
import { games } from "@/lib/games";
import type { NewGuestbookEntry } from "@/lib/api/types";
import { Gamepad2, CircleHelp } from "lucide-react";

type GuestbookProps = {
    mode: "view"|"sign";
};

export default function Guestbook({mode}:GuestbookProps) {
    const [entries, setEntries] = useState<GuestbookEntry[]>([]);
    const [loading, setLoading] = useState(true);

    const [name, setName] = useState("");
    const [message, setMessage] = useState("");
    const [favoriteGame, setFavoriteGame] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState("");

    async function handleSubmit(e: { preventDefault: () => void }) {
        e.preventDefault();

        setSubmitting(true);
        setSuccess(false);
        setError("");

        const entry: NewGuestbookEntry = {
            name,
            message,
            favorite_game: favoriteGame === "" ? null : favoriteGame
        };

        try {
            await submitGuestbookEntry(entry);

            setName("");
            setMessage("");
            setFavoriteGame("");
            setSuccess(true);
        } catch {
            setError("Der Eintrag konnte nicht gespeichert werden.");
        } finally {
            setSubmitting(false);
        }
    }
    function formatDate(date: string) {
        const parts = new Intl.DateTimeFormat("de-DE", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        }).formatToParts(new Date(date.replace(" ", "T") + "Z"));

        const get = (type: string) =>
            parts.find(p => p.type === type)?.value ?? "";

        return `${get("day")}.${get("month")}. ${get("year")}, ${get("hour")}:${get("minute")}`;
    }
    useEffect(()=>{
        async function loadEntries() {
            try{
                const data = await getGuestbookEntries();
                setEntries(data);
            }
            catch (error){
                console.error("Guzestbook konnte nich geladen werden:", error);
            }
            finally{
                setLoading(false);
            }
            
        }

        loadEntries();
    },[]);

    return(
        <div>{mode === "view" ? (
            <div className="space-y-3">
                {entries.map((entry) => (
                    <div
                        key={entry.id}
                        className="rounded-md border border-[#355542] bg-[#141c16] p-4 space-y-2"
                    >
                        <div className="flex items-center justify-between gap-3">
                            <strong className="text-[#78dba9]">
                                {entry.name}
                            </strong>

                            <span className="text-xs text-[#82988a] digital-font">
                                {formatDate(entry.created_at)}
                            </span>
                        </div>

                        <p className="whitespace-pre-wrap break-words text-sm text-[#c5d5c9]">
                            {entry.message}
                        </p>

                        <div className="flex items-center gap-1 text-xs text-[#82988a]">
                            {entry.favorite_game ? (
                                <>
                                    <Gamepad2 size={14} />
                                    <span>Favorite game:</span>
                                    <span className="text-[#78dba9]">
                                        {entry.favorite_game}
                                    </span>
                                </>
                            ) : (
                                <>
                                    <CircleHelp size={14} />
                                    <span>Not specified</span>
                                </>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        ):(
            <form onSubmit={handleSubmit} className="mt-4 space-y-5">
                <div>
                    <label htmlFor="guestbook-name"className="text-sm font-semibold text-[#78dba9]">Name</label>
                    <input
                        id="guestbook-name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        maxLength={40}
                        className="w-full rounded-md border border-[#355542] bg-[#141c16] px-3 py-2 text-sm text-[#c5d5c9] outline-none transition-colors focus:border-[#78dba9] focus:ring-1 focus:ring-[#78dba9]"
                        required
                    />
                </div>

                <div>
                    <label htmlFor="guestbook-message"className="text-sm font-semibold text-[#78dba9]">Nachricht</label>
                    <textarea
                        id="guestbook-message"
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        maxLength={500}
                        className="w-full min-h-28 resize-y rounded-md border border-[#355542] bg-[#141c16] px-3 py-2 text-sm text-[#c5d5c9] outline-none transition-colors focus:border-[#78dba9] focus:ring-1 focus:ring-[#78dba9]"
                        required
                    />
                </div>

                <div>
                    <label htmlFor="guestbook-game"className="text-sm font-semibold text-[#78dba9]">Lieblingsspiel (optional)</label>
                    <select
                        id="guestbook-game"
                        className="w-full rounded-md border border-[#355542] bg-[#141c16] px-3 py-2 text-sm text-[#c5d5c9] outline-none transition-colors focus:border-[#78dba9] focus:ring-1 focus:ring-[#78dba9]"
                        value={favoriteGame}
                        onChange={(e) => setFavoriteGame(e.target.value)}
                    >
                        <option value="">Keines</option>
                        {games.map((game) => (
                            <option key={game} value={game}>
                                {game}
                            </option>
                        ))}
                    </select>
                </div>

                <button type="submit" disabled={submitting}className="rounded-md border border-[#355542] bg-[#183b29] px-4 py-2 text-sm font-semibold text-[#78dba9] transition-colors hover:bg-[#234b34] disabled:cursor-not-allowed disabled:opacity-50">
                    {submitting ? "Wird gesendet..." : "Eintrag abschicken"}
                </button>

                {success && <p className="text-xs text-[#78dba9]">Eintrag erfolgreich gespeichert!</p>}
                {error && <p className="text-xs text-[#f87171]">{error}</p>}
            </form>
        )}
        </div>
    );
}