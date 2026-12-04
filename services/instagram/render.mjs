const isOfficialCover = (value) => {
 const u = new URL(value);
 if(u.protocol!=='https:'||u.username||u.password||u.port||u.hash) return false;
 const p=u.pathname;
 if(/[\\\\]/.test(p) || /%(?:2f|5c|00)/i.test(p))return false;
 if(u.hostname==='assets.cafecomia.cc')return p.startsWith('/covers/');
 if(u.hostname==='about.fb.com')return /^\/(?:br\/)?wp-content\/uploads\//.test(p);
 if(u.hostname==='storage.googleapis.com')return /^\/(?:gweb-uniblog-publish-prod|gweb-developer-goog-blog-assets)\/images\//.test(p);
 if(u.hostname==='images.ctfassets.net')return /^\/(?:kftzwdyauwt9|j22is2dtoxu1)\//.test(p);
 return false;
};
const firstParagraph = (post) => {
 const first=post.paragraphs?.[0];
 if(typeof first!=='string'||!first.trim()||first==='::cafe-guide-v1::') throw Error('Primeiro parágrafo indisponível para legenda automática; requer revisão.');
 if(Array.from(first).length>2200)throw Error('Primeiro parágrafo excede o limite da legenda; requer revisão.');
 return first;
};
import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import { instagramHtml } from '../../src/lib/cafe-instagram-render.ts';
const slug=process.env.POST_SLUG||'';
const fixture=process.argv.includes('--fixture');
let post;
if(fixture){
 post={slug:'render-smoke-test',title:'Como usar a nova IA da Meta?',paragraphs:['Exemplo de legenda de teste.'],topic:'ferramentas',status:'published',published_at:'2026-12-03T12:00:00Z'};
}else{
 if(!/^[a-z0-9-]{1,180}$/.test(slug))throw Error('Slug inválido');
 const url=new URL('/rest/v1/cafe_posts',process.env.CAFE_SUPABASE_URL);
 if(url.protocol!=='https:'||!url.hostname.endsWith('.supabase.co'))throw Error('Origem Supabase inválida');
 const key=process.env.CAFE_SUPABASE_ANON_KEY;
 if(!key)throw Error('Configure CAFE_SUPABASE_ANON_KEY somente leitura');
 url.search=new URLSearchParams({select:'slug,title,paragraphs,topic,summary,content_type,status,published_at,image_url',slug:'eq.'+slug,status:'eq.published',published_at:'lte.'+new Date().toISOString(),limit:'1'}).toString();
 const r=await fetch(url,{headers:{apikey:key,Authorization:'Bearer '+key},signal:AbortSignal.timeout(15000),redirect:'error'});
 if(!r.ok)throw Error('Falha consulta de artigo: '+r.status);
 [post]=await r.json();
 if(!post||post.status!=='published')throw Error('Artigo não está publicado');
}
let cover;
if(fixture){
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350"><rect width="1080" height="1350" fill="#29334c"/><circle cx="540" cy="450" r="260" fill="#ae3677"/></svg>';
 cover='data:image/svg+xml;base64,'+Buffer.from(svg).toString('base64');
}else{
 if(!post.image_url)throw Error('Artigo sem capa: selecione uma imagem no painel antes da renderização.');
 const u=new URL(post.image_url);
 // Do not accept unknown hosts or follow redirects; SSRF boundary for the runner.
 if(!isOfficialCover(u.href))throw Error('Capa fora da biblioteca R2 e das origens oficiais permitidas');
 const r=await fetch(u,{signal:AbortSignal.timeout(20000),redirect:'error'});
 const type=(r.headers.get('content-type')||'').split(';')[0];
 if(!r.ok||!['image/jpeg','image/png','image/webp','image/avif'].includes(type))throw Error('Capa inválida ou indisponível');
 const reader=r.body.getReader();const parts=[];let size=0;
 try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>12*1024*1024){await reader.cancel();throw Error('Capa muito grande');}parts.push(Buffer.from(value));}}finally{reader.releaseLock();}
 cover='data:'+type+';base64,'+Buffer.concat(parts).toString('base64');
}
const caption=firstParagraph(post);
const browser=await chromium.launch({headless:true});
try{
 const page=await browser.newPage({viewport:{width:1080,height:1350},deviceScaleFactor:1});
 await page.route('**/*',route=>route.abort());
 await page.setContent(instagramHtml(post.title,cover,50),{waitUntil:'load'});
 const valid=await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode()));const h=document.querySelector('.content-group').getBoundingClientRect();return h.top>=0&&h.bottom<=1350&&[...document.images].every(i=>i.naturalWidth>0);});
 if(!valid)throw Error('Arte inválida: título excede o layout ou imagem não carregou');
 await mkdir('out/instagram',{recursive:true});
 const data=await page.screenshot({type:'jpeg',quality:92,path:'out/instagram/post.jpg'});
 if(data[0]!==255||data[1]!==216)throw Error('Exportação JPEG inválida');
 await writeFile('out/instagram/caption.txt',caption);
 await writeFile('out/instagram/metadata.json',JSON.stringify({slug:post.slug,published_at:post.published_at,width:1080,height:1350,format:'jpeg',fixture},null,2));
 console.log('Arte JPEG e legenda geradas. Nenhuma publicação externa realizada.');
}finally{await browser.close();}
