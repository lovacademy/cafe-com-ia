const labels:Record<string,string>={chatgpt:"ChatGPT",claude:"Claude",lovable:"Lovable",codex:"Codex",gemini:"Gemini",grok:"Grok",desenvolvimento:"Desenvolvimento",automacao:"Automação",ferramentas:"Ferramentas"};
export type EditionItem={slug:string;title:string;summary:string;topic?:string;image_url?:string|null;image_alt?:string|null};
export function editionTopic(item:Pick<EditionItem,"topic"|"slug">){
 const topic=item.topic??item.slug.split("-")[0]??"";return Object.hasOwn(labels,topic)?topic:"ferramentas";
}
// A Dose do Dia never substitutes a real article cover with generic artwork.
export function editionImage(item:EditionItem):{image_url:string|null;image_alt:string|null}{
 const raw=item.image_url;
 if(typeof raw==="string"){
  try{const u=new URL(raw);if(u.protocol==="https:"&&!u.username&&!u.password&&!/\/news\/dose-[^/]+\.png$/i.test(u.pathname)&&!/\.(svgz?|heic|heif|bmp|tiff?)$/i.test(u.pathname))return {image_url:raw,image_alt:item.image_alt?.trim()||item.title};}catch{}
 }
 return {image_url:null,image_alt:null};
}
export function illustratedEditionItem(item:EditionItem):EditionItem&{image_url:string|null;image_alt:string|null}{return {...item,topic:editionTopic(item),...editionImage(item)};}
