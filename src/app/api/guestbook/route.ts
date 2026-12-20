import { getGuestbookEntries,addGuestbookEntry } from "@/lib/api/guestbook-service";
import {validateGuestbookEntry} from "@/lib/api/validators";
import { censorProfanity } from "../profanity-filter";

export async function GET() {
    const entries = getGuestbookEntries();

     const censoredEntries = entries.map(entry => ({
        ...entry,
        name: censorProfanity(entry.name),
        message: censorProfanity(entry.message),
    }));


    return Response.json(censoredEntries);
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

