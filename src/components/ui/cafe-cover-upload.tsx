import {useRef,useState,type ChangeEvent} from "react";
const MAX=350*1024;
type Decoded={source:CanvasImageSource;width:number;height:number;close:()=>void};
async function decode(file:File):Promise<Decoded>{
 if(typeof createImageBitmap==="function"){try{const b=await createImageBitmap(file);if(b.width&&b.height)return {source:b,width:b.width,height:b.height,close:()=>b.close()};b.close();}catch{/* Safari fallback */}}
 const href=URL.createObjectURL(file);
 try{const image=await new Promise<HTMLImageElement>((resolve,reject)=>{const i=new Image();const timer=setTimeout(()=>{i.onload=null;i.onerror=null;i.src="";reject(Error("Tempo limite ao abrir a imagem."));},20000);i.onload=()=>{clearTimeout(timer);resolve(i);};i.onerror=()=>{clearTimeout(timer);reject(Error("Não foi possível abrir a foto. Se estiver em HEIC, tente JPEG ou PNG."));};i.src=href;});if(!image.naturalWidth||!image.naturalHeight)throw Error("Imagem inválida.");return {source:image,width:image.naturalWidth,height:image.naturalHeight,close:()=>URL.revokeObjectURL(href)};}catch(e){URL.revokeObjectURL(href);throw e;}
}
function encode(canvas:HTMLCanvasElement,type:string,quality:number):Promise<Blob|null>{return new Promise(resolve=>{const timer=setTimeout(()=>resolve(null),5000);try{canvas.toBlob(b=>{clearTimeout(timer);resolve(b?.type===type?b:null);},type,quality);}catch{clearTimeout(timer);resolve(null);}});}
export async function optimizeCover(file:File):Promise<Blob>{
 if(!file.size||file.size>20*1024*1024||!(/^image\/(?:jpeg|jpg|png|webp|heic|heif|heic-sequence|heif-sequence)$/i.test(file.type)||(!file.type&&/\.(jpe?g|png|webp|heic|heif)$/i.test(file.name))))throw Error("Escolha JPEG, PNG, WebP ou HEIC de até 20 MB.");
 const d=await decode(file),canvas=document.createElement("canvas");
 try{const longest=Math.max(d.width,d.height);if(file.type==="image/webp"&&file.size<=MAX&&longest<=1200)return file;
 for(const bound of [1200,960,768,600]){const ratio=Math.min(1,bound/longest);canvas.width=Math.max(1,Math.round(d.width*ratio));canvas.height=Math.max(1,Math.round(d.height*ratio));const ctx=canvas.getContext("2d");if(!ctx)throw Error("Não foi possível preparar a imagem.");ctx.drawImage(d.source,0,0,canvas.width,canvas.height);
 for(const q of [.82,.65,.48,.32]){const b=await encode(canvas,"image/webp",q);if(!b)break;if(b.size<=MAX)return b;}
 ctx.globalCompositeOperation="destination-over";ctx.fillStyle="#fff";ctx.fillRect(0,0,canvas.width,canvas.height);ctx.globalCompositeOperation="source-over";
 for(const q of [.82,.65,.48,.32]){const b=await encode(canvas,"image/jpeg",q);if(!b)break;if(b.size<=MAX)return b;}}
 throw Error("Não foi possível otimizar para 350 KB. Tente uma foto menor.");}finally{d.close();canvas.width=1;canvas.height=1;}
}
export function CafeCoverUpload({onUploaded,onBusyChange,disabled=false}:{onUploaded?:(url:string)=>void;onBusyChange?:(busy:boolean)=>void;disabled?:boolean}={}){
 const [busy,setBusy]=useState(false),[status,setStatus]=useState(""),[failed,setFailed]=useState(false);const running=useRef(false),picker=useRef<HTMLInputElement>(null);
 async function upload(e:ChangeEvent<HTMLInputElement>){const input=e.currentTarget,file=input.files?.[0];if(!file||running.current||disabled)return;running.current=true;setBusy(true);onBusyChange?.(true);setFailed(false);setStatus("Preparando imagem...");
 try{const blob=await optimizeCover(file);setStatus("Enviando ao Cloudflare R2...");const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),45000);let res:Response;try{res=await fetch("/api/cafe/admin-upload-image",{method:"POST",credentials:"same-origin",headers:{"Content-Type":blob.type},body:blob,signal:controller.signal});}finally{clearTimeout(timer);}const data=await res.json().catch(()=>null);if(!res.ok||typeof data?.url!=="string")throw Error(data?.error||(res.status===401?"Sua sessão expirou. Entre novamente.":"Falha no upload (HTTP "+res.status+")."));setStatus("Imagem enviada à biblioteca.");onUploaded?.(data.url);}
 catch(e){setFailed(true);setStatus(e instanceof Error&&e.name==="AbortError"?"O envio demorou demais. Tente novamente.":e instanceof Error?e.message:"Falha ao enviar.");}finally{running.current=false;setBusy(false);onBusyChange?.(false);input.value="";}}
 return <><label>Enviar imagem<input ref={picker} type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif" disabled={busy||disabled} onChange={e=>void upload(e)} style={{position:"absolute",width:1,height:1,opacity:0,overflow:"hidden",clipPath:"inset(50%)"}}/></label><button type="button" className="cafe-primary" disabled={busy||disabled} onClick={()=>picker.current?.click()}>{busy?"Enviando imagem...":"Selecionar foto ou arquivo"}</button><small>WebP ou JPEG otimizado, até 1200 px e 350 KB. Cloudflare R2.</small>{status&&<small role={failed?"alert":"status"} aria-live="polite">{status}</small>}</>;
}
