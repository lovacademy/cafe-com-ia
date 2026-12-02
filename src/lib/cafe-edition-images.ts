const labels:Record<string,string>={chatgpt:"ChatGPT",claude:"Claude",lovable:"Lovable",codex:"Codex",gemini:"Gemini",desenvolvimento:"Desenvolvimento",automacao:"Automação",ferramentas:"Ferramentas"};
export type EditionItem={slug:string;title:string;summary:string;topic?:string;image_url?:string|null;image_alt?:string|null};
export function editionTopic(item:Pick<EditionItem,"topic"|"slug">){
 const topic=item.topic??item.slug.split("-")[0]??"";return Object.hasOwn(labels,topic)?topic:"ferramentas";
}
export function fallbackEditionImage(item:Pick<EditionItem,"topic"|"slug">){const topic=editionTopic(item);return {image_url:"/news/dose-"+topic+".png",image_alt:"Ilustração editorial sobre "+labels[topic]};}
// WebP and AVIF are browser-compatible; do not substitute real R2 covers.
export function editionImage(item:EditionItem):{image_url:string;image_alt:string}{
 const fallback=fallbackEditionImage(item),raw=item.image_url;
 if(typeof raw==="string"){
  if(/^\/news\/dose-(chatgpt|claude|lovable|codex|gemini|desenvolvimento|automacao|ferramentas)\.png$/.test(raw))return {image_url:raw,image_alt:item.image_alt?.trim()||fallback.image_alt};
  try{const u=new URL(raw);if(u.protocol==="https:"&&!u.username&&!u.password&&!/\.(svgz?|heic|heif|bmp|tiff?)$/i.test(u.pathname))return {image_url:u.href,image_alt:item.image_alt?.trim()||item.title};}catch{}
 }
 return fallback;
}
export function illustratedEditionItem(item:EditionItem):EditionItem&{image_url:string;image_alt:string}{return {...item,topic:editionTopic(item),...editionImage(item)};}
