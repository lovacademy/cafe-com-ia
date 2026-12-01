export const AVATAR_SIZE=200;
export type CropPoint={x:number;y:number};
export function cropGeometry(width:number,height:number,zoom:number,position:CropPoint){
 const z=Math.min(4,Math.max(1,zoom)),scale=Math.max(1/width,1/height)*z;
 const w=width*scale,h=height*scale;
 const x=Math.max(-(w-1)/2,Math.min((w-1)/2,position.x)),y=Math.max(-(h-1)/2,Math.min((h-1)/2,position.y));
 return {w,h,x,y,left:(1-w)/2+x,top:(1-h)/2+y};
}
// Some WebKit versions can display WebP but cannot encode it with Canvas.
export async function encodeAvatar(canvas:HTMLCanvasElement){
 let best:Blob|null=null;
 for(const mime of ["image/webp","image/jpeg"]){
  for(const quality of [.86,.76,.66,.56,.46,.36]){
   let blob:Blob|null;
   try{blob=await new Promise<Blob|null>((resolve,reject)=>{try{canvas.toBlob(resolve,mime,quality);}catch(e){reject(e);}});}
   catch{break;}
   // Unsupported encoders may silently return PNG. Never mislabel bytes.
   if(!blob||blob.type!==mime||!blob.size)break;
   if(blob.size<=24*1024)return blob;
   if(!best||blob.size<best.size)best=blob;
  }
  if(best&&best.size<=64*1024)return best;
 }
 if(best&&best.size<=64*1024)return best;
 throw Error("Não foi possível processar a foto. Selecione a imagem novamente e tente salvar.");
}
