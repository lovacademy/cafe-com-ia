// Versioned envelope in existing text[]; keeps legacy short articles unchanged.
export const GUIDE_MARKER="::cafe-guide-v1::";
export const GUIDE_LIMIT=40000;
export function isGuide(p:readonly string[]){return p.length===2&&p[0]===GUIDE_MARKER;}
export function guideBody(p:readonly string[]){return isGuide(p)?p[1]:p.join("\n\n");}
export function packGuide(body:string){const value=body.trim();if(!value||value.length>GUIDE_LIMIT)throw Error("Preencha o guia com até 40.000 caracteres.");return [GUIDE_MARKER,value];}
export function safeGuideUrl(value:string){try{const u=new URL(value);return u.protocol==="https:"&&!u.username&&!u.password?u.href:null;}catch{return null;}}
export type GuideBlock={kind:"heading"|"paragraph"|"code"|"bullet"|"task"|"number"|"quote"|"image"|"divider";text:string;level?:number;url?:string;language?:string;checked?:boolean};
export function parseGuide(source:string):GuideBlock[]{
 const lines=source.replace(/\r\n?/g,"\n").split("\n"),blocks:GuideBlock[]=[];
 let paragraph:string[]=[];
 const flush=()=>{if(paragraph.length){blocks.push({kind:"paragraph",text:paragraph.join("\n")});paragraph=[];}};
 for(let i=0;i<lines.length;i++){
  const line=lines[i],trim=line.trim();
  const fence=trim.match(/^(\x60{3,}|~{3,})([\w+-]*)\s*$/);
  if(fence){flush();const content:string[]=[];while(i+1<lines.length){i++;const closing=lines[i].trim();if(closing.startsWith(fence[1])&&closing.replace(new RegExp("^"+fence[1][0]+"{"+fence[1].length+",}"),"").trim()==="")break;content.push(lines[i]);}blocks.push({kind:"code",text:content.join("\n"),language:fence[2]});continue;}
  if(!trim){flush();continue;}
  const h=trim.match(/^(#{1,3})\s+(.+)$/),img=trim.match(/^!\[([^\]]*)\]\((https:\/\/[^\s)]+)\)$/),bullet=trim.match(/^[-*+]\s+(.+)$/),number=trim.match(/^\d+[.)]\s+(.+)$/);
  if(h){flush();blocks.push({kind:"heading",level:Math.min(h[1].length+1,4),text:h[2]});}
  else if(img&&safeGuideUrl(img[2])){flush();blocks.push({kind:"image",text:img[1],url:safeGuideUrl(img[2])!});}
  else if(bullet){flush();const task=bullet[1].match(/^\[([ xX])\]\s+(.+)$/);if(task)blocks.push({kind:"task",text:task[2],checked:task[1].toLowerCase()==="x"});else blocks.push({kind:"bullet",text:bullet[1]});}
  else if(number){flush();blocks.push({kind:"number",text:number[1]});}
  else if(/^>\s?/.test(trim)){flush();blocks.push({kind:"quote",text:trim.replace(/^>\s?/,"")});}
  else if(/^(-{3,}|\*{3,})$/.test(trim)){flush();blocks.push({kind:"divider",text:""});}
  else paragraph.push(line);
 }
 flush();return blocks;
}
export const guidePresets=[
 {title:"Remover marca d’água Lovable",slug:"remover-marca-dagua-lovable",topic:"lovable"},
 {title:"Integrar Mercado Pago à Lovable",slug:"integrar-mercado-pago-lovable",topic:"lovable"},
 {title:"Integrando login Google à Lovable",slug:"integrando-login-google-lovable",topic:"lovable"},
 {title:"Editor de vídeo automático com Codex",slug:"editor-de-video-automatico-codex",topic:"codex"}
] as const;
