type ReadJsonResult = 
    | {success:true;data:unknown}
    |{
        success: false;
        status: 400 | 413;
        error: string;
    };

export async function readBoundedJson(
    request: Request,
    maxBytes: number
):Promise<ReadJsonResult> {
    if (!Number.isSafeInteger(maxBytes) || maxBytes <= 0) {
        throw new RangeError("Invalid maxBytes");
    }
    const contentLength = request.headers.get("content-length");

    if(contentLength !== null) {
        const length = Number(contentLength);

        if(!Number.isSafeInteger(length)|| length < 0){
            return {
                success: false,
                status: 400,
                error:"Invalid Content Length",
            };
        }

        if (length> maxBytes) {
            return{
                success: false,
                status:413,
                error:"Request body too large",
            };
        }
    }

    if (!request.body) {
        return {
            success: false,
            status: 400,
            error: "Invalid JSON",
        };
    }


    const reader = request.body.getReader();
    const chunks: Uint8Array[] = [];
    let totalBytes = 0;
    
    try{
        while(true) {
            const result = await reader.read();

            if (!result) {
                return {
                    success: false,
                    status: 400,
                    error: "Could not read request body",
                };
            }

            if (result.done) break;

            const value = result.value;

            totalBytes += value.byteLength;

            if(totalBytes>maxBytes) {
                await reader.cancel();

                return {
                    success: false,
                    status: 413,
                    error: "Requestbody too large"
                };
            }

            chunks.push(value);
        }
    }
    catch{
        return{
            success: false,
            status: 400,
            error:"Could not read request body"
        }
    }
    finally{
        reader.releaseLock();
    }
    
    const body = new Uint8Array(totalBytes);
    let offset = 0;

    for(const chunk of chunks){
        body.set(chunk,offset);
        offset+= chunk.byteLength;
    }

    try{
        const text = new TextDecoder("utf-8", {
            fatal: true,
        }).decode(body);

        return{
            success:true,
            data: JSON.parse(text),
        };
    }catch {
        return{
            success:false,
            status: 400,
            error: "Invalid JSON",
        };
    }

}
