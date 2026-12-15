import {isPongHighscore} from "@/lib/api/validators";
import {getHighscores, processHighscore } from "@/lib/api/highscore-service";

export async function GET(){
    return Response.json({
        status: "online",
        highscores: getHighscores()
    });
}

export async function POST(request: Request) {
    let body:unknown;
    try {
        body = await request.json();
    } catch {
        return Response.json(
            { error: "Invalid JSON" },
            { status: 400 }
        );
    }
    if(
        !isPongHighscore(body)
    ){
        return Response.json(
            {error:"Invalid highscore data "},
            {status: 400}
        );
    }

    const result = processHighscore(body);

return Response.json({
    received: true,
    data: result
});
}