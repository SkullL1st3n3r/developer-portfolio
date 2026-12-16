import { getGuestbookEntries,addGuestbookEntry } from "@/lib/api/guestbook-service";
import {validateGuestbookEntry} from "@/lib/api/validators";

export async function GET() {
    const entries = getGuestbookEntries();

    return Response.json(entries);
}

export async function POST(request: Request){
    let body:unknown;
    try {
        body = await request.json();
    } catch {
        return Response.json(
            { error: "Invalid JSON" },
            { status: 400 }
        );
    }
    if(!validateGuestbookEntry(body)){
         return Response.json(
            {error:"Invalid guestbook data"},
            {status: 400}
        );
    }
    const result = addGuestbookEntry(body);
    return Response.json({
        received:true,
        data: result
    },{status:201});
}