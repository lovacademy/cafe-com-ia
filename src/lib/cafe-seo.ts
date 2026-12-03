import {canonicalSlug} from "./cafe-slugs";
import {publicConfig} from "./cafe-public-cache";

const origin="https://cafecomia.cc";
const slugPattern=/^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const xml=(v:string)=>v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g,"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&apos;");
const NEWS_LIMIT=1000, SITEMAP_LIMIT=50000, PAGE_SIZE=500;
type SitemapPost={slug:string;published_at:string;updated_at?:string|null;title:string;image_url?:string|null};
const isLive=(request:Request)=>new URL(request.url).hostname==="cafecomia.cc";
const noStore={"Cache-Control":"no-store","Content-Type":"text/plain; charset=utf-8"};
const allowedMethod=(request:Request)=>request.method==="GET"||request.method==="HEAD";

export function robots(request:Request){
 if(!allowedMethod(request))return new Response(null,{status:405,headers:{Allow:"GET, HEAD",...noStore}});
 const body=isLive(request)?"User-agent: *\nAllow: /\nDisallow: /backend/\nDisallow: /api/\nDisallow: /para-depois\nDisallow: /cancelar-newsletter\nSitemap: "+origin+"/sitemap.xml\nSitemap: "+origin+"/news-sitemap.xml\n":"User-agent: *\nDisallow: /\n";
 return new Response(request.method==="HEAD"?null:body,{headers:{"Content-Type":"text/plain; charset=utf-8","Cache-Control":"public, max-age=300"}});
}

export function buildSitemap(rows:SitemapPost[],newsOnly:boolean,now:Date){
 const nodes=(newsOnly?[]:["/","/atualizacoes","/dicas","/em-alta","/explorar","/dose-do-dia","/sobre","/politica-editorial"]).map(path=>"<url><loc>"+origin+path+"</loc></url>");
 const seen=new Set<string>();
 const end=now.getTime(),start=end-48*3600000;
 for(const p of rows){
  if(typeof p.slug!=="string"||!slugPattern.test(p.slug)||typeof p.title!=="string"||!p.title.trim())continue;
  const published=Date.parse(p.published_at);
  if(!Number.isFinite(published)||published>end||(newsOnly&&published<start))continue;
  const slug=canonicalSlug(p.slug);
  if(!slugPattern.test(slug)||seen.has(slug))continue;
  if(nodes.length>=(newsOnly?NEWS_LIMIT:SITEMAP_LIMIT))break;
  seen.add(slug);
  const updated=Date.parse(p.updated_at||p.published_at);
  const d=Number.isFinite(updated)&&updated>=published&&updated<=end?updated:published;
  let extra="";
  if(newsOnly){
   extra="<news:news><news:publication><news:name>Café com IA</news:name><news:language>pt</news:language></news:publication><news:publication_date>"+new Date(published).toISOString()+"</news:publication_date><news:title>"+xml(p.title)+"</news:title></news:news>";
  }else if(typeof p.image_url==="string"&&p.image_url.startsWith("https://")){
   extra="<image:image><image:loc>"+xml(p.image_url)+"</image:loc></image:image>";
  }
  nodes.push("<url><loc>"+xml(origin+"/noticia/"+slug)+"</loc><lastmod>"+new Date(d).toISOString()+"</lastmod>"+extra+"</url>");
 }
 return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"'+(newsOnly?' xmlns:news="http://www.google.com/schemas/sitemap-news/0.9"':' xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"')+'>\n'+nodes.join("\n")+"\n</urlset>\n";
}

export async function sitemap(request:Request,runtime?:unknown){
 if(!isLive(request))return new Response("Not found",{status:404,headers:noStore});
 if(!allowedMethod(request))return new Response(null,{status:405,headers:{Allow:"GET, HEAD",...noStore}});
 const newsOnly=new URL(request.url).pathname==="/news-sitemap.xml";
 const config=publicConfig(runtime);
 const unavailable=()=>new Response(request.method==="HEAD"?null:"Sitemap temporarily unavailable",{status:503,headers:{...noStore,"Retry-After":"60"}});
 if(!config.url||!config.key){console.error("Cafe sitemap: public database configuration missing");return unavailable();}
 const now=new Date(),rows:SitemapPost[]=[];
 const max=newsOnly?NEWS_LIMIT:SITEMAP_LIMIT;
 const started=Date.now();
 try{
  for(let offset=0;offset<max;offset+=PAGE_SIZE){
   const u=new URL(config.url.replace(/\/$/,"")+"/rest/v1/cafe_posts");
   const params=new URLSearchParams({select:"slug,published_at,updated_at,title,image_url",status:"eq.published",order:"published_at.desc,slug.asc",limit:String(Math.min(PAGE_SIZE,max-offset)),offset:String(offset)});
   params.append("published_at","lte."+now.toISOString());
   if(newsOnly)params.append("published_at","gte."+new Date(now.getTime()-48*3600000).toISOString());
   u.search=params.toString();
   let page:SitemapPost[]|undefined;
   for(let attempt=0;attempt<2;attempt++){
    try{
     const remaining=10000-(Date.now()-started);
     if(remaining<=0)throw Error("deadline");
     const res=await fetch(u,{headers:{apikey:config.key,Authorization:"Bearer "+config.key,Accept:"application/json"},signal:AbortSignal.timeout(Math.min(4500,remaining))});
     if(!res.ok)throw Error("upstream HTTP "+res.status);
     const data:unknown=await res.json();
     if(!Array.isArray(data))throw Error("invalid upstream response");
     page=data as SitemapPost[];break;
    }catch(error){if(attempt===1)throw error;}
   }
   if(!page)throw Error("missing page");
   rows.push(...page);
   if(page.length<PAGE_SIZE)break;
  }
  const body=buildSitemap(rows,newsOnly,now);
  return new Response(request.method==="HEAD"?null:body,{status:200,headers:{"Content-Type":"application/xml; charset=utf-8","Cache-Control":"public, max-age=60","X-Content-Type-Options":"nosniff"}});
 }catch(error){
  console.error("Cafe sitemap generation failed",{path:new URL(request.url).pathname,message:error instanceof Error?error.message:"unknown"});
  return unavailable();
 }
}
