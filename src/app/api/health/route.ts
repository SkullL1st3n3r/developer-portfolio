import {isPongHighscore} from "@/lib/api/validators";

export async function GET(){
    return Response.json({
        status: "online",
        message:"Portfolio backend is running!"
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

    return Response.json({
        received: true,
        data: body
    });
}