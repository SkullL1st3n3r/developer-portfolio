import {
    updateGuestbookEntry,
    deleteGuestbookEntry
} from "@/lib/api/guestbook-service";

import { validateGuestbookEntry } from "@/lib/api/validators";
import { isAdminRequest } from "@/lib/api/admin-auth";

type RouteContext = {
    params: Promise<{ id: string }>;
};

export async function PATCH(
    request: Request,
    context:RouteContext
){
    if(!isAdminRequest(request)){
        return Response.json(
            {error: "Unauthorized"},
            {status: 401}
        );
    }
    
    const{id: rawId} = await context.params;
    const id = Number(rawId);

    if (!/^[1-9]\d*$/.test(rawId) || !Number.isSafeInteger(id)) {
        return Response.json(
            { error: "Invalid guestbook ID" },
            { status: 400 }
        );
    }

    let body: unknown;

    try {
        body = await request.json();
    } catch {
        return Response.json(
            { error: "Invalid JSON" },
            { status: 400 }
        );
    }

      if (!validateGuestbookEntry(body)) {
        return Response.json(
            { error: "Invalid guestbook data" },
            { status: 400 }
        );
    }

    const updatedEntry = updateGuestbookEntry(id, body);

    if (!updatedEntry) {
        return Response.json(
            { error: "Guestbook entry not found" },
            { status: 404 }
        );
    }

    return Response.json({
        updated: true,
        data: updatedEntry
    });

}

export async function DELETE(
    request: Request,
    context: RouteContext
) {
    if (!isAdminRequest(request)) {
        return Response.json(
            { error: "Unauthorized" },
            { status: 401 }
        );
    }

    const { id: rawId } = await context.params;
    const id = Number(rawId);

    if (!/^[1-9]\d*$/.test(rawId) || !Number.isSafeInteger(id)) {
        return Response.json(
            { error: "Invalid guestbook ID" },
            { status: 400 }
        );
    }

    const deleted = deleteGuestbookEntry(id);

    if (!deleted) {
        return Response.json(
            { error: "Guestbook entry not found" },
            { status: 404 }
        );
    }

    return Response.json({
        deleted: true,
        id
    });
}