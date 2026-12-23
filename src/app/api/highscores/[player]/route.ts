import { isAdminRequest } from "@/lib/api/admin-auth";
import { deleteHighscore } from "@/lib/api/highscore-service";
import { Difficulty } from "@/lib/api/types";

type RouteContext = {
    params : Promise<{
        player:string;
    }>;
};

function isDifficulty(value: string | null): value is Difficulty {
    return (
        value === "easy" ||
        value === "normal" ||
        value === "hard"
    );
}

export async function DELETE(
    request: Request,
    context: RouteContext
){
    if(!isAdminRequest(request)) {
        return Response.json(
            {error: "Unauthorized"},
            {status: 401}
        );
    }

    const { player } = await context.params;

    if (!/^[A-Z]{3}$/.test(player)) {
        return Response.json(
            { error: "Invalid Player Initials" },
            { status: 400 }
        );
    }

    const difficulty = new URL(request.url)
    .searchParams.get("difficulty");

    if (!isDifficulty(difficulty)) {
        return Response.json(
            { error: "Invalid difficulty" },
            { status: 400 }
        );
    }

    const deleted = deleteHighscore(player, difficulty);

    if(!deleted) {
        return Response.json(
            {error:"Highscore not found"},
            {status: 404}
        );
    }

    return Response.json({
        deleted:true,
        player,
        difficulty,
    });
}