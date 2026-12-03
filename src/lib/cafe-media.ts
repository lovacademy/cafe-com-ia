// The Worker uses a native R2 bucket binding, no storage credentials in browser code.
type Bucket={put:(key:string,value:ArrayBuffer,opts:{httpMetadata:{contentType:string;cacheControl:string}})=>Promise<unknown>};
export async function uploadCover(request:Request,runtime:unknown,origin:string|undefined,prefix="covers/"){
 const bucket=(runtime as {CAFE_MEDIA?:Bucket}|undefined)?.CAFE_MEDIA;
 if(!bucket||typeof bucket.put!=="function"){console.error("Cafe media binding unavailable",{binding:"CAFE_MEDIA",operation:"upload"});throw new Error("Armazenamento de imagens temporariamente indisponível.");}
 origin=origin||"https://assets.cafecomia.cc";
 const base=new URL(origin);if(base.protocol!=="https:"||base.username||base.password||base.pathname!=="/"||base.search||base.hash)throw Error("Origem de mídia inválida.");
 const avatar=prefix.startsWith("avatars/");const contentType=request.headers.get("content-type");
 if(contentType!=="image/webp"&&contentType!=="image/jpeg")throw Error("Envie uma imagem WebP ou JPEG otimizada.");
 const max=(avatar?64:350)*1024,reader=request.body?.getReader();if(!reader)throw Error("Imagem vazia.");
 const chunks:Uint8Array[]=[];let size=0;
 try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>max){await reader.cancel();throw Error(avatar?"Foto acima de 64 KB após otimização.":"Imagem acima de 350 KB.");}chunks.push(value);}}finally{reader.releaseLock();}
 const bytes=new Uint8Array(size);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length;}
 const tag=(a:number,b:number)=>String.fromCharCode(...bytes.slice(a,b));
 if(contentType==="image/webp"&&(size<20||tag(0,4)!=="RIFF"||tag(8,12)!=="WEBP"||!["VP8 ","VP8L","VP8X"].includes(tag(12,16))))throw Error("Imagem WebP inválida.");
 if(contentType==="image/jpeg"&&!jpegDimensions(bytes))throw Error("Imagem JPEG inválida.");
 if(avatar){const dimensions=contentType==="image/jpeg"?jpegDimensions(bytes):webpDimensions(bytes);if(!dimensions||dimensions.width!==200||dimensions.height!==200)throw Error("A foto precisa ser válida e ter 200 × 200 pixels.");}
 const digest=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes.buffer))).map(v=>v.toString(16).padStart(2,"0")).join("");
 const key=prefix+digest+(contentType==="image/jpeg"?".jpg":".webp");
 await bucket.put(key,bytes.buffer,{httpMetadata:{contentType:contentType!,cacheControl:"public, max-age=31536000, immutable"}});
 return new URL("/"+key,base).href;
}

type MediaObject={key:string;size:number;uploaded?:Date;httpMetadata?:{contentType?:string}};
type MediaBucket={list:(opts:{limit:number;cursor?:string;include?:string[]})=>Promise<{objects:MediaObject[];truncated:boolean;cursor?:string}>;get:(key:string)=>Promise<{body:ReadableStream;size:number;httpMetadata?:{contentType?:string}}|null>;delete:(key:string)=>Promise<void>;head:(key:string)=>Promise<MediaObject|null>};
function mediaBucket(runtime:unknown){const bucket=(runtime as {CAFE_MEDIA?:MediaBucket}|undefined)?.CAFE_MEDIA;if(!bucket)throw Error("Biblioteca de imagens temporariamente indisponível.");return bucket;}
const imageExtension=/\.(?:webp|jpe?g|png|gif|avif|svg|ico|bmp|tiff?|heic|heif|apng)$/i;
function isImage(o:MediaObject){return imageExtension.test(o.key)||!!o.httpMetadata?.contentType?.startsWith("image/");}
export function mediaPublicUrl(origin:string|undefined,key:string){const base=new URL(origin||"https://assets.cafecomia.cc");if(base.protocol!=="https:"||base.username||base.password||base.pathname!=="/"||base.search||base.hash)throw Error("Origem inválida.");return new URL("/"+key.split("/").map(encodeURIComponent).join("/"),base).href;}
export function validMediaKey(key:unknown):key is string{return typeof key==="string"&&key.length>0&&new TextEncoder().encode(key).length<=1024&&!/[\u0000-\u001f\u007f\\]/.test(key)&&key.split("/").every(s=>s!==""&&s!=="."&&s!=="..");}
export function canDeleteMedia(key:string){return key.startsWith("covers/")&&validMediaKey(key);}
export async function listCovers(runtime:unknown,origin:string|undefined,cursor?:string){
 const page=await mediaBucket(runtime).list({limit:100,include:["httpMetadata"],...(cursor?{cursor}:{})});
 return {items:page.objects.filter(o=>validMediaKey(o.key)&&isImage(o)).map(o=>({key:o.key,size:o.size,url:mediaPublicUrl(origin,o.key),uploaded:o.uploaded?new Date(o.uploaded).toISOString():null,protected:!canDeleteMedia(o.key),selectable:!o.key.startsWith("avatars/")&&!/\.svg$/i.test(o.key)&&o.httpMetadata?.contentType!=="image/svg+xml"})),cursor:page.truncated?page.cursor??null:null};
}
export async function getLibraryImage(runtime:unknown,key:string){if(!validMediaKey(key))throw Error("Arquivo inválido.");const object=await mediaBucket(runtime).get(key);if(!object||!isImage({key,size:object.size,httpMetadata:object.httpMetadata}))return null;return object;}
export async function removeLibraryImage(runtime:unknown,key:string){if(!canDeleteMedia(key))throw Error("Imagem protegida do sistema.");const bucket=mediaBucket(runtime);const object=await bucket.head(key);if(!object||!isImage(object))return false;await bucket.delete(key);return true;}

export async function deleteReaderAvatar(runtime:unknown,avatar:string,userId:string){const key=new URL(avatar).pathname.slice(1);if(!key.startsWith("avatars/"+userId+"/")||!/^[a-z0-9/-]+\.(webp|jpg)$/.test(key))return;const bucket=(runtime as {CAFE_MEDIA?:{delete:(key:string)=>Promise<void>}}|undefined)?.CAFE_MEDIA;if(bucket)await bucket.delete(key);}

// Read WebP canvas dimensions without trusting client-provided metadata.
export function webpDimensions(b:Uint8Array):{width:number;height:number}|null{
 if(b.length<30)return null;const tag=String.fromCharCode(...b.slice(12,16));const u24=(i:number)=>b[i]+(b[i+1]<<8)+(b[i+2]<<16);if(tag==="VP8X")return {width:1+u24(24),height:1+u24(27)};
 if(tag==="VP8L"&&b[20]===0x2f)return {width:1+(b[21]|((b[22]&63)<<8)),height:1+((b[22]>>6)|(b[23]<<2)|((b[24]&15)<<10))};
 if(tag==="VP8 "&&b[23]===0x9d&&b[24]===1&&b[25]===0x2a)return {width:(b[26]|b[27]<<8)&16383,height:(b[28]|b[29]<<8)&16383};return null;
}

/** JPEG marker parser; dimensions must come from a valid frame, before scan data. */
export function jpegDimensions(b:Uint8Array):{width:number;height:number}|null{
 if(b.length<12||b[0]!==0xff||b[1]!==0xd8||b[b.length-2]!==0xff||b[b.length-1]!==0xd9)return null;
 let i=2;let frame:{width:number;height:number}|null=null;
 while(i<b.length-2){
  if(b[i++]!==0xff)return null;
  while(i<b.length&&b[i]===0xff)i++;
  const marker=b[i++];
  if(marker===0xda){if(i+2>b.length)return null;const n=(b[i]<<8)|b[i+1];return n>=6&&i+n<b.length-2?frame:null;}
  if(marker===0xd9||marker===0x00||marker===0xd8||i+2>b.length)return null;
  if(marker===1||marker>=0xd0&&marker<=0xd7)continue;
  const length=(b[i]<<8)|b[i+1];
  if(length<2||i+length>b.length-2)return null;
  if([0xc0,0xc1,0xc2].includes(marker)){
   if(length<8||frame)return null;
   const height=(b[i+3]<<8)|b[i+4],width=(b[i+5]<<8)|b[i+6],components=b[i+7];
   if(b[i+2]!==8||!width||!height||![1,3].includes(components)||length!==8+3*components)return null;
   frame={width,height};
  }
  i+=length;
 }
 return null;
}
