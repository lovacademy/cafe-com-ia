import {canonicalSlug,legacySlug} from "./cafe-slugs";
import snapshot from "./cafe-feed-snapshot.json";
// Public data only. Never pass session cookies or service-role credentials here.
type PublicKind="feed"|"post"|"edition"|"profiles";
export type PublicQuery={kind:PublicKind;mode?:string;topic?:string;q?:string;offset?:number;limit?:number;slug?:string;date?:string};
type PublicConfig={url:string;key:string;origin:string};
const modes=new Set(["feed","latest","trending","tips","updates"]);
const topics=new Set(["","chatgpt","claude","lovable","codex","gemini","desenvolvimento","automacao","ferramentas"]);
const slugPattern=/^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export function normalizePublicQuery(p:URLSearchParams):PublicQuery{
 const kind=p.get("kind");
 if(kind==="feed"){const mode=p.get("mode")??"feed",topic=p.get("topic")??"",q=(p.get("q")??"").trim(),offset=Number(p.get("offset")??0),limit=Number(p.get("limit")??8);if(!modes.has(mode)||!topics.has(topic)||q.length>120||!Number.isInteger(offset)||offset<0||offset>50000||![3,5,8].includes(limit))throw Error("Consulta inválida.");return {kind,mode,topic,q,offset,limit};}
 if(kind==="post"){const slug=p.get("slug")??"";if(slug.length>180||!slugPattern.test(slug))throw Error("Slug inválido.");return {kind,slug};}
 if(kind==="edition"){const date=p.get("date")??"";if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(Date.parse(date)))throw Error("Data inválida.");return {kind,date};}
 if(kind==="profiles")return {kind};
 throw Error("Consulta inválida.");
}
export function queryParams(q:PublicQuery){const p=new URLSearchParams();for(const [k,v] of Object.entries(q))if(v!==undefined)p.set(k,String(v));return p;}
export function publicConfig(runtime?:unknown):PublicConfig{
 const env=runtime&&typeof runtime==="object"?runtime as Record<string,unknown>:{};
 const value=(v:unknown)=>typeof v==="string"&&v.trim()?v.trim():undefined;
 return {url:value(env.SUPABASE_URL)??import.meta.env.VITE_SUPABASE_URL??"",key:value(env.SUPABASE_ANON_KEY)??import.meta.env.VITE_SUPABASE_ANON_KEY??"",origin:import.meta.env.VITE_CAFE_PUBLIC_URL??"https://cafecomia.cc"};
}
const columns="id,slug,title,summary,paragraphs,topic,content_type,author,source_url,source_name,image_url,image_alt,youtube_id,video_url,published_at,updated_at,likes,saves,reads,clicks,views,seo_title,seo_description,seo_focus_keyphrase,seo_keywords";
export function upstreamQuery(q:PublicQuery):{path:string;body?:Record<string,unknown>}{
 if(q.kind==="feed"){const base={p_topic:q.topic,p_query:q.q,p_offset:q.offset,p_limit:q.limit};return q.mode==="tips"||q.mode==="updates"?{path:"rpc/cafe_editorial_feed?select="+columns,body:{...base,p_content_type:q.mode==="tips"?"tip":"update"}}:{path:"rpc/cafe_feed?select="+columns,body:{...base,p_mode:q.mode}};}
 if(q.kind==="post")return {path:"cafe_posts?select="+columns+"&status=eq.published&published_at=lte."+encodeURIComponent(new Date().toISOString())+"&slug=eq."+encodeURIComponent(q.slug!)+"&limit=1"};
 if(q.kind==="edition")return {path:"cafe_editions?select=edition_date,published_at,title,items&edition_date=eq."+encodeURIComponent(q.date!)+"&limit=1"};
 return {path:"cafe_editorial_profiles?select=author,avatar"};
}
export function cacheSeconds(q:PublicQuery){return q.kind==="post"||q.kind==="feed"||q.kind==="edition"?0:q.kind==="profiles"?300:0;}
type EdgeCache={match:(key:Request)=>Promise<Response|undefined>;put:(key:Request,value:Response)=>Promise<void>;delete:(key:Request)=>Promise<boolean>};
function edge(){try{return (globalThis.caches as unknown as {default?:EdgeCache}|undefined)?.default;}catch{return undefined;}}
const memory=new Map<string,{until:number;data:unknown}>();
const lastGood=new Map<string,{until:number;data:unknown}>();
const STALE_SECONDS=7*86400;
const known=new Map<string,PublicQuery>();
const MAX=128;
let generation=0;
function remember<T>(map:Map<string,T>,k:string,v:T){map.delete(k);map.set(k,v);while(map.size>MAX){const first=map.keys().next().value;if(first===undefined)break;map.delete(first);}}
function keyFor(config:PublicConfig,q:PublicQuery){const u=new URL("/__cafe_public_cache/v12",config.origin);u.search=queryParams(q).toString();u.searchParams.set("project",new URL(config.url).hostname);return u.href;}
export function emergencyPublic(q:PublicQuery):unknown[]{
 const rows=snapshot.posts.map(p=>({...p,slug:canonicalSlug(p.slug)}));
 if(q.kind==="post")return rows.filter(p=>p.slug===canonicalSlug(q.slug??"")).slice(0,1);
 if(q.kind!=="feed")return [];
 const norm=(s:string)=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/\bcloud\b/g,"claude");
 const term=norm((q.q??"").replace(/^#/,""));
 const filtered=rows.filter(p=>(!q.topic||p.topic===q.topic)&&(!term||norm([p.title,p.summary,p.topic].join(" ")).includes(term))&&(q.mode!=="tips"||p.content_type==="tip")&&(q.mode!=="updates"||p.content_type==="update")&&(q.mode!=="trending"||p.likes+p.saves>0||p.clicks>=3||p.reads>=3));
 if(q.mode==="trending")filtered.sort((a,b)=>(b.likes+b.saves*2+b.clicks)-(a.likes+a.saves*2+a.clicks));
 return filtered.slice(q.offset??0,(q.offset??0)+(q.limit??8));
}
async function upstream(config:PublicConfig,q:PublicQuery,signal?:AbortSignal){
 const {path,body}=upstreamQuery(q);
 const res=await fetch(config.url.replace(/\/$/,"")+"/rest/v1/"+path,{method:body?"POST":"GET",signal,headers:{apikey:config.key,Authorization:"Bearer "+config.key,"Content-Type":"application/json"},...(body?{body:JSON.stringify(body)}:{})});
 if(!res.ok){let code="";try{const body=await res.json() as {code?:unknown};if(typeof body.code==="string"&&/^[A-Z0-9_]{1,30}$/.test(body.code))code=body.code;}catch{}throw Error("Public upstream HTTP "+res.status+(code?" "+code:""));}
 let data:unknown=await res.json();
 if(q.kind==="post"&&Array.isArray(data)&&data.length===0&&q.slug){const alias=legacySlug(q.slug);if(alias)return upstream(config,{...q,slug:alias},signal);}
 if(Array.isArray(data)&&(q.kind==="post"||q.kind==="feed"))return data.map(p=>p&&typeof p.slug==="string"?{...p,slug:canonicalSlug(p.slug)}:p);
 if(q.kind==="edition"&&Array.isArray(data)){const slugs=[...new Set(data.flatMap(e=>Array.isArray(e.items)?e.items.map((p:{slug:string})=>p.slug):[]))].filter(s=>typeof s==="string"&&slugPattern.test(s));if(!slugs.length)return data.map(e=>({...e,items:[]}));const aliases=[...new Set(slugs.flatMap(s=>[s,canonicalSlug(s),legacySlug(s)].filter(Boolean)))];const params=new URLSearchParams({select:"slug",status:"eq.published",published_at:"lte."+new Date().toISOString(),slug:"in.("+aliases.join(",")+")"});const live=await fetch(config.url.replace(/\/$/,"")+"/rest/v1/cafe_posts?"+params.toString(),{signal,headers:{apikey:config.key,Authorization:"Bearer "+config.key}});if(!live.ok)throw Error("Não foi possível confirmar as publicações da edição.");const active=new Set((await live.json() as {slug:string}[]).map(p=>canonicalSlug(p.slug)));return data.map(e=>({...e,items:Array.isArray(e.items)?e.items.filter((p:{slug:string})=>active.has(canonicalSlug(p.slug))).map((p:{slug:string})=>({...p,slug:canonicalSlug(p.slug)})):[]}));}
 return data;
}
export async function readPublic<T>(q0:PublicQuery,config=publicConfig(),signal?:AbortSignal):Promise<T>{
 const q=normalizePublicQuery(queryParams(q0));
 if(!config.url||!config.key){if(q.kind==="feed"||q.kind==="post")return emergencyPublic(q) as T;throw Error("Serviço ainda não configurado.");}
 const ttl=cacheSeconds(q);
 if(!ttl){try{return await upstream(config,q,signal??AbortSignal.timeout(8000)) as T;}catch(e){if(signal?.aborted)throw e;if(q.kind==="feed"&&(q.mode==="feed"||q.mode==="latest")&&!q.q){const params=new URLSearchParams({select:columns,status:"eq.published",published_at:"lte."+new Date().toISOString(),order:"published_at.desc,id.asc",limit:String(q.limit),offset:String(q.offset)});if(q.topic)params.set("topic",q.topic===" "? "":"eq."+q.topic);const res=await fetch(config.url.replace(/\/$/,"")+"/rest/v1/cafe_posts?"+params.toString(),{signal:AbortSignal.timeout(6000),headers:{apikey:config.key,Authorization:"Bearer "+config.key}});if(res.ok){const rows=await res.json();if(Array.isArray(rows))return rows.map(p=>({...p,slug:canonicalSlug(p.slug)})) as T;}}throw e;}}
 const k=keyFor(config,q),cache=edge(),request=new Request(k),staleRequest=new Request(k+"&last_good=1"),version=generation;
 // Each Worker invocation owns its own I/O. Only settled JSON is shared between requests.
 const work=(async()=>{
  remember(known,k,q);
  if(cache){try{const hit=await cache.match(request);if(hit){const cached=await hit.json();if(Array.isArray(cached))return cached;}}catch{/* fail open */}}
  const local=memory.get(k);if(local&&local.until>Date.now())return local.data;
  // The upstream timeout belongs to this invocation, not another reader.
  let data:unknown;
  try{data=await upstream(config,q,AbortSignal.timeout(8000));if(!Array.isArray(data))throw Error("Invalid public data response");}
  catch(firstError){
   try{
   console.warn("Cafe public read failed",q.kind,q.mode??"",firstError instanceof Error?firstError.message:String(firstError));
   if(q.kind==="feed"&&(q.mode==="feed"||q.mode==="latest")){
    // The ranking RPC is an optimization, not a dependency of the public home.
    const params=new URLSearchParams({select:columns,status:"eq.published",published_at:"lte."+new Date().toISOString(),order:"published_at.desc,id.asc",limit:String(q.limit),offset:String(q.offset)});
    if(q.topic)params.set("topic","eq."+q.topic);
    if(q.q)throw firstError; // preserve search semantics; do not show unrelated results
    const response=await fetch(config.url.replace(/\/$/,"")+"/rest/v1/cafe_posts?"+params.toString(),{signal:AbortSignal.timeout(6000),headers:{apikey:config.key,Authorization:"Bearer "+config.key}});
    if(!response.ok)throw Error("Public direct query HTTP "+response.status);
    const rows=await response.json();if(!Array.isArray(rows))throw firstError;
    data=rows.map(p=>({...p,slug:canonicalSlug(p.slug)}));
   }else{
    data=await upstream(config,q,AbortSignal.timeout(6000));if(!Array.isArray(data))throw firstError;
   }
   }catch(retryError){
    console.error("Cafe public retry failed",{kind:q.kind,mode:q.mode,offset:q.offset,error:retryError instanceof Error?retryError.message:String(retryError)});
    const previous=lastGood.get(k);if(previous&&previous.until>Date.now())return previous.data;
    if(cache){try{const stale=await cache.match(staleRequest);if(stale){const rows=await stale.json();if(Array.isArray(rows)&&rows.length)return rows;}}catch{/* fall through */}}
    if(q.kind==="feed"||q.kind==="post"){console.warn("Cafe public emergency snapshot",{kind:q.kind,mode:q.mode,offset:q.offset});return emergencyPublic(q);}
    throw retryError;
   }
  }
  const age=Array.isArray(data)&&data.length===0?Math.min(30,ttl):ttl;
  if(version===generation){remember(memory,k,{until:Date.now()+age*1000,data});if(Array.isArray(data)&&data.length&&(q.kind==="feed"||q.kind==="post"))remember(lastGood,k,{until:Date.now()+STALE_SECONDS*1000,data});if(cache){try{await cache.put(request,new Response(JSON.stringify(data),{headers:{"Content-Type":"application/json","Cache-Control":"public, max-age="+age}}));if(Array.isArray(data)&&data.length&&(q.kind==="feed"||q.kind==="post"))await cache.put(staleRequest,new Response(JSON.stringify(data),{headers:{"Content-Type":"application/json","Cache-Control":"public, max-age="+STALE_SECONDS}}));}catch{/* bounded isolate cache remains */}}}
  return data;
 })();
 return await work as T;
}
// Local invalidation only: other Cloudflare locations expire by TTL. No private state.
export async function invalidatePublic(kind:"posts"|"edition"|"profiles",slug?:string){
 generation++;const cache=edge();const keys=[...known].filter(([,q])=>kind==="posts"?(q.kind==="feed"||(q.kind==="post"&&(!slug||q.slug===slug))):q.kind===kind);
 await Promise.all(keys.map(async ([k])=>{memory.delete(k);lastGood.delete(k);known.delete(k);if(cache)try{await Promise.all([cache.delete(new Request(k)),cache.delete(new Request(k+"&last_good=1"))]);}catch{/* TTL fallback */}}));
}
export async function publicEndpoint(request:Request,runtime?:unknown):Promise<Response>{
 if(request.method!=="GET")return new Response(null,{status:405,headers:{"Cache-Control":"no-store"}});
 let q:PublicQuery;try{q=normalizePublicQuery(new URL(request.url).searchParams);}catch{return Response.json({error:"Consulta inválida."},{status:400,headers:{"Cache-Control":"no-store"}});}
 try{const data=await readPublic(q,publicConfig(runtime),request.signal);return Response.json(data,{headers:{"Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});}catch(e){console.error("Cafe public endpoint error",{kind:q.kind,mode:q.mode,offset:q.offset,ray:request.headers.get("cf-ray"),error:e instanceof Error?e.message:String(e)});return Response.json({error:"Não foi possível carregar as publicações."},{status:503,headers:{"Cache-Control":"no-store"}});}
}
