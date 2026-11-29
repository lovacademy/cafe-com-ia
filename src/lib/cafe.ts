import {news,topics,topicName,type News} from "./news";
import {typeForMode,type ContentType} from "./cafe-content-type";
import {illustratedEditionItem,type EditionItem} from "./cafe-edition-images";
export type {EditionItem} from "./cafe-edition-images";
export {topics,topicName};
export type Post={id:string;slug:string;title:string;summary:string;paragraphs:string[];topic:string;content_type?:ContentType|null;author:"manual"|"automatic";source_url:string;source_name:string;image_url:string|null;image_alt:string|null;published_at:string|null;likes:number;saves:number;reads:number;demo?:boolean};
export type FeedMode="feed"|"latest"|"trending"|"saved"|"tips"|"updates";
export const pageSize=8;
export const configured=Boolean(import.meta.env.VITE_SUPABASE_URL&&import.meta.env.VITE_SUPABASE_ANON_KEY);
const demos:Post[]=news.map((n:News,i)=>({id:n.slug,slug:n.slug,title:n.title,summary:n.body[0],paragraphs:i%2===0?n.body:[n.body[0]],topic:n.topic,content_type:"tip",author:i%3===0?"manual":"automatic",source_url:n.source.url,source_name:n.source.name,image_url:i%2===0?n.image??null:null,image_alt:n.imageAlt??null,published_at:null,likes:0,saves:0,reads:0,demo:true}));
const norm=(s:string)=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/\bcloud\b/g,"claude");
async function publicFetch<T>(path:string,body?:unknown,signal?:AbortSignal):Promise<T>{const key=import.meta.env.VITE_SUPABASE_ANON_KEY;const res=await fetch(import.meta.env.VITE_SUPABASE_URL.replace(/\/$/,"")+"/rest/v1/"+path,{method:body?"POST":"GET",signal,headers:{apikey:key,Authorization:"Bearer "+key,"Content-Type":"application/json"},...(body?{body:JSON.stringify(body)}:{})});if(!res.ok)throw Error("Não foi possível carregar as publicações.");return res.json();}
export async function feed(mode:FeedMode="feed",topic="",query="",offset=0,signal?:AbortSignal):Promise<Post[]>{
 const kind=typeForMode(mode);
 if(!configured){if(mode==="saved")return [];const q=norm(query.replace(/^#/,""));const sample=mode==="trending"?[demos[2],demos[0],demos[4],demos[3],demos[7]].filter(Boolean):demos;return sample.filter(p=>(!kind||p.content_type===kind)&&(!topic||p.topic===topic)&&(!q||norm([p.title,p.summary,p.topic].join(" ")).includes(q))).slice(offset,offset+pageSize);}
 if(kind)return publicFetch<Post[]>("rpc/cafe_editorial_feed",{p_content_type:kind,p_topic:topic,p_query:query,p_offset:offset,p_limit:pageSize},signal);
 return publicFetch<Post[]>("rpc/cafe_feed",{p_mode:mode,p_topic:topic,p_query:query,p_offset:offset,p_limit:pageSize},signal);
}
export async function latest(){return (await feed("latest")).slice(0,3);}
export async function getPost(slug:string):Promise<Post|null>{if(!configured)return demos.find(p=>p.slug===slug)??null;const rows=await publicFetch<Post[]>("cafe_posts?select=*&slug=eq."+encodeURIComponent(slug)+"&limit=1");return rows[0]??null;}
export type Edition={edition_date:string;published_at:string;title:string;items:EditionItem[];demo?:boolean};
export function brazilDate(now=new Date()){const parts=new Intl.DateTimeFormat("en-CA",{timeZone:"America/Sao_Paulo",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(now);return ["year","month","day"].map(k=>parts.find(p=>p.type===k)?.value).join("-");}
export async function getEdition():Promise<Edition|null>{const today=brazilDate();if(!configured)return {edition_date:today,published_at:today+"T07:00:00-03:00",title:"Bom dia! Seu café está servido.",items:demos.slice(0,3).map(({slug,title,summary,topic,image_url,image_alt})=>illustratedEditionItem({slug,title,summary,topic,image_url,image_alt})),demo:true};const rows=await publicFetch<Edition[]>("cafe_editions?select=edition_date,published_at,title,items&edition_date=eq."+today+"&published_at=lte."+encodeURIComponent(new Date().toISOString())+"&limit=1");return rows[0]?{...rows[0],items:rows[0].items.map(illustratedEditionItem)}:null;}
export function editionLabel(edition:Edition){const day=edition.edition_date.split("-").reverse().join("/");const hour=new Intl.DateTimeFormat("pt-BR",{hour:"2-digit",minute:"2-digit",hourCycle:"h23",timeZone:"America/Sao_Paulo"}).format(new Date(edition.published_at));return "Publicado "+(edition.edition_date===brazilDate()?"hoje ":"")+day+" - "+hour+"h";}
export const postHref=(p:Post)=>"/noticia/"+p.slug;
export const topicHref=(slug:string)=>"/topico/"+slug;
export function authorName(p:Post){return p.author==="manual"?"@lovacademy":"@cafecomia.cc";}
export function timeLabel(p:Post){if(!p.published_at)return "";return new Intl.DateTimeFormat("pt-BR",{day:"2-digit",month:"short",hour:"2-digit",minute:"2-digit",timeZone:"America/Sao_Paulo"}).format(new Date(p.published_at));}
export type Session={email:string;admin:boolean;username:string|null};
export async function api<T=unknown>(action:string,body:Record<string,unknown>={}):Promise<T>{const res=await fetch("/api/cafe/"+action,{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});const data=await res.json();if(!res.ok)throw Error(data.error??"Não foi possível concluir.");return data;}

/** Human-readable, stable editorial URL. Editors may refine before initial publication. */
export function slugFromTitle(title:string){return title.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,180).replace(/-+$/g,"");}

export type EditorialAuthor="manual"|"automatic";
export type EditorialProfile={author:EditorialAuthor;avatar:string};
export const defaultAvatars:Record<EditorialAuthor,string>={manual:"/cafe/avatar-manual.webp",automatic:"/cafe/avatar-automatic.webp"};
export async function getEditorialProfiles():Promise<EditorialProfile[]>{if(!configured)return [];return publicFetch<EditorialProfile[]>("cafe_editorial_profiles?select=author,avatar");}
