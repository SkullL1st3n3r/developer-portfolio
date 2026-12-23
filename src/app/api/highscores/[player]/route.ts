import { isAdminRequest } from "@/lib/api/admin-auth";
import { deleteHighscore } from "@/lib/api/highscore-service";
import { error } from "console";

type RouteContext = {
    params : Promise<{
        player:string;
    }>;
};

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

    const deleted = deleteHighscore(player);

    if(!deleted) {
        return Response.json(
            {error:"Highscore not found"},
            {status: 404}
        );
    }

    return Response.json({
        deleted:true,
        player,
    });
}