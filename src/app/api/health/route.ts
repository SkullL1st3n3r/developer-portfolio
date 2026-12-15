export async function GET(){
    return Response.json({
        status: "online",
        message:"Portfolio backend is running!"
    });
}

