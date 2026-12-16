"useclient";

import { useEffect,useState } from "react";
import { getHighscores } from "@/lib/api/highscore-client";
import type { PongHighscore } from "@/lib/api/types";

export default function HighscoreBoard() {
    const [highscores, sethighscores] = useState<PongHighscore[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    
    useEffect(()=> {
        async function loadHighscores(){
        try {
            const data = await getHighscores();
            sethighscores(data);
        }catch{
            setError("Scoreboard konnte nicht geladen werden.");
        }finally{
            setLoading(false);
        }
    }
    loadHighscores();
    },[]);


    return (
    <div className="space-y-3">
        <p className="text-[#78dba9] font-bold">
            PONG HIGH SCORE TABLE
        </p>

        {loading ? (
            <p className="text-[#82988a]">Loading scoreboard...</p>
        ) : error ? (
            <p className="text-red-400">{error}</p>
        ) : highscores.length === 0 ? (
            <p className="text-[#82988a]">No scores recorded yet.</p>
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