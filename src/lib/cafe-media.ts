// The Worker uses a native R2 bucket binding, no storage credentials in browser code.
type Bucket={put:(key:string,value:ArrayBuffer,opts:{httpMetadata:{contentType:string;cacheControl:string}})=>Promise<unknown>};
export async function uploadCover(request:Request,runtime:unknown,origin:string|undefined,prefix="covers/"){
 const bucket=(runtime as {CAFE_MEDIA?:Bucket}|undefined)?.CAFE_MEDIA;
 if(!bucket||!origin)throw new Error("Armazenamento R2 ainda não configurado.");
 const base=new URL(origin);if(base.protocol!=="https:"||base.username||base.password||base.pathname!=="/"||base.search||base.hash)throw Error("Origem de mídia inválida.");
 if(request.headers.get("content-type")!=="image/webp")throw Error("Envie uma imagem WebP otimizada.");
 const max=350*1024,reader=request.body?.getReader();if(!reader)throw Error("Imagem vazia.");
 const chunks:Uint8Array[]=[];let size=0;
 try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>max){await reader.cancel();throw Error("Imagem acima de 350 KB.");}chunks.push(value);}}finally{reader.releaseLock();}
 const bytes=new Uint8Array(size);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length;}
 const tag=(a:number,b:number)=>String.fromCharCode(...bytes.slice(a,b));
 if(size<20||tag(0,4)!=="RIFF"||tag(8,12)!=="WEBP"||!["VP8 ","VP8L","VP8X"].includes(tag(12,16)))throw Error("Imagem WebP inválida.");
 const digest=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes.buffer))).map(v=>v.toString(16).padStart(2,"0")).join("");
 const key=prefix+digest+".webp";
 await bucket.put(key,bytes.buffer,{httpMetadata:{contentType:"image/webp",cacheControl:"public, max-age=31536000, immutable"}});
 return new URL("/"+key,base).href;
}

export async function listCovers(runtime:unknown,origin:string|undefined,cursor?:string){
 const bucket=(runtime as {CAFE_MEDIA?:{list:(opts:{prefix:string;limit:number;cursor?:string})=>Promise<{objects:{key:string;size:number}[];truncated:boolean;cursor?:string}>}}|undefined)?.CAFE_MEDIA;
 if(!bucket||!origin)throw Error("Armazenamento R2 não configurado.");
 const base=new URL(origin);if(base.protocol!=="https:"||base.username||base.password)throw Error("Origem inválida.");
 const page=await bucket.list({prefix:"covers/",limit:60,...(cursor?{cursor}:{})});
 return {items:page.objects.filter(o=>/^covers\/[a-f0-9]{64}\.webp$/.test(o.key)).map(o=>({...o,url:new URL("/"+o.key,base).href})),cursor:page.truncated?page.cursor??null:null};
}

export async function deleteReaderAvatar(runtime:unknown,avatar:string,userId:string){const key=new URL(avatar).pathname.slice(1);if(!key.startsWith("avatars/"+userId+"/")||!/^[a-z0-9/-]+\.webp$/.test(key))return;const bucket=(runtime as {CAFE_MEDIA?:{delete:(key:string)=>Promise<void>}}|undefined)?.CAFE_MEDIA;if(bucket)await bucket.delete(key);}
