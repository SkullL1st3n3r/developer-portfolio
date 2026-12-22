import {isPongHighscore} from "@/lib/api/validators";
import {getHighscores, processHighscore } from "@/lib/api/highscore-service";
import { readBoundedJson } from "@/lib/api/read-json";

export async function GET(){
    const highscores = getHighscores();

        return Response.json(highscores);
}

export async function POST(request: Request) {
    const parsed = await readBoundedJson(request, 1024);
    if (!parsed.success) {
        return Response.json(
            { error: parsed.error },
            { status: parsed.status }
        );
    }

    if (!isPongHighscore(parsed.data)) {
        return Response.json(
            { error: "Invalid highscore data" },
            { status: 400 }
        );
    }

    const result = processHighscore(parsed.data);

    return Response.json({
        received: true,
        data: result
    });
}