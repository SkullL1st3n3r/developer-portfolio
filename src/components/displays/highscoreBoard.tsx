"use client";

import { useEffect,useState } from "react";
import { getHighscores } from "@/lib/api/highscore-client";
import type { PongHighscore, Difficulty } from "@/lib/api/types";

const difficulties: Difficulty[] = ["easy", "normal", "hard"];

export default function HighscoreBoard() {
    const [difficulty, setDifficulty] = useState<Difficulty>("normal");
    const [highscores, sethighscores] = useState<PongHighscore[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    
    useEffect(()=> {
        let cancelled = false;
        async function loadHighscores(){
            setLoading(true);
            setError("");
            try {
                const data = await getHighscores(difficulty);
                if(!cancelled){
                    sethighscores(data);
                }
            }catch{
                if (!cancelled) {
                    setError("Scoreboard konnte nicht geladen werden.");
                }
            }finally{
                if (!cancelled) {
                    setLoading(false);
                }
            }
    }

    loadHighscores();

        return () => {
            cancelled = true;
        };
    },[difficulty]);


    return (
        <div className="space-y-3">
            <p className="text-[#78dba9] font-bold">
                PONG HIGH SCORE TABLE
            </p>

            <div className="flex gap-2">
                    {difficulties.map((level) => (
                        <button
                            key={level}
                            type="button"
                            onClick={() => setDifficulty(level)}
                            className={`rounded border px-3 py-1 font-mono text-sm transition-colors ${
                                difficulty === level
                                    ? "border-[#78dba9] bg-[#78dba9]/15 text-[#78dba9]"
                                    : "border-[#355542] text-[#82988a] hover:border-[#78dba9]"
                            }`}
                        >
                            {level.toUpperCase()}
                        </button>
                    ))}
                </div>

                {loading ? (
                    <p className="text-[#82988a]">Loading scoreboard...</p>
                ) : error ? (
                    <p className="text-red-400">{error}</p>
                ) : highscores.length === 0 ? (
                    <p className="text-[#82988a]">
                        No scores recorded yet.
                    </p>
                ) : (
                    <div className="space-y-2">
                        {highscores.map((highscore, index) => (
                            <div
                                key={highscore.player}
                                className="flex items-center justify-between rounded-md border border-[#355542] bg-[#141c16] px-3 py-2"
                            >
                                <div className="flex items-center gap-3">
                                    <span className="digital-font text-sm text-[#78dba9]">
                                        #{index + 1}
                                    </span>

                                    <span className="font-semibold text-[#c5d5c9]">
                                        {highscore.player}
                                    </span>
                                </div>

                                <span className="digital-font text-[#78dba9]">
                                    {highscore.score}
                                </span>
                            </div>
                        ))}
                    </div>
                )}
        </div>
    );

}