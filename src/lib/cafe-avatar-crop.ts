export const AVATAR_SIZE=200;
export type CropPoint={x:number;y:number};
export function cropGeometry(width:number,height:number,zoom:number,position:CropPoint){
 const z=Math.min(4,Math.max(1,zoom)),scale=Math.max(1/width,1/height)*z;
 const w=width*scale,h=height*scale;
 const x=Math.max(-(w-1)/2,Math.min((w-1)/2,position.x)),y=Math.max(-(h-1)/2,Math.min((h-1)/2,position.y));
 return {w,h,x,y,left:(1-w)/2+x,top:(1-h)/2+y};
}
export async function encodeAvatar(canvas:HTMLCanvasElement){
 let result:Blob|null=null;
 for(const quality of [.86,.76,.66,.56,.46,.36]){
  result=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,"image/webp",quality));
  if(!result||result.type!=="image/webp")throw Error("Seu navegador não conseguiu gerar a foto. Tente outro navegador.");
  if(result.size<=24*1024)break;
 }
 if(!result||result.size>64*1024)throw Error("Não foi possível otimizar a foto. Escolha outra imagem.");
 return result;
}
