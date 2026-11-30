import {createFileRoute,notFound} from "@tanstack/react-router";
import {CafeLayout,Article} from "@/components/cafe";
import {getPost,latest,topicName} from "@/lib/cafe";
const origin="https://cafecomia.cc";
export const Route=createFileRoute("/noticia/$slug")({
 loader:async({params})=>{const [post,recent]=await Promise.all([getPost(params.slug),latest()]);if(!post)throw notFound();return {post,latest:recent};},
 head:({loaderData:d})=>{
  const p=d?.post;if(!p)return {meta:[{name:"robots",content:"noindex, follow"}]};
  const canonical=origin+"/noticia/"+p.slug,rawDescription=p.seo_description||p.summary,description=rawDescription.length>160?rawDescription.slice(0,157).replace(/\s+\S*$/,"")+"…":rawDescription;const seoTitle=p.seo_title||p.title;
  const image=p.image_url?.startsWith("https://")?p.image_url:null;
  return {links:[{rel:"canonical",href:canonical}],meta:[
   {title:seoTitle+" | Café com IA"},{name:"description",content:description},{name:"robots",content:p.demo?"noindex, follow":"index, follow, max-image-preview:large"},
   {property:"og:title",content:p.title},{property:"og:description",content:description},{property:"og:type",content:"article"},{property:"og:url",content:canonical},{property:"og:site_name",content:"Café com IA"},{property:"og:locale",content:"pt_BR"},
   {property:"article:section",content:topicName(p.topic)},...(p.published_at?[{property:"article:published_time",content:p.published_at}]:[]),...(p.updated_at?[{property:"article:modified_time",content:p.updated_at}]:[]),
   {name:"twitter:card",content:image?"summary_large_image":"summary"},{name:"twitter:title",content:p.title},{name:"twitter:description",content:description},
   ...(image?[{property:"og:image",content:image},{property:"og:image:alt",content:p.image_alt??p.title},{name:"twitter:image",content:image},{name:"twitter:image:alt",content:p.image_alt??p.title}]:[])
  ]};
 },component:Page});
function Page(){const data=Route.useLoaderData();const p=data.post;const canonical=origin+"/noticia/"+p.slug;const json={"@context":"https://schema.org","@type":p.content_type==="tip"?"Article":"NewsArticle",headline:p.title,description:p.seo_description||p.summary,keywords:[p.seo_focus_keyphrase,...(p.seo_keywords||[])].filter(Boolean),inLanguage:"pt-BR",mainEntityOfPage:{"@type":"WebPage","@id":canonical},url:canonical,datePublished:p.published_at??undefined,dateModified:p.updated_at??p.published_at??undefined,author:{"@type":"Organization",name:"Café com IA",url:origin},publisher:{"@type":"Organization",name:"Café com IA",url:origin,logo:{"@type":"ImageObject",url:origin+"/cafe/logo.png"}},articleSection:topicName(p.topic),articleBody:p.paragraphs.join("\n\n"),citation:p.source_url,...(p.image_url?{image:[p.image_url]}:{})};return <CafeLayout latest={data.latest}>{!p.demo&&<script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(json).replace(/</g,"\\u003c")}}/>}<Article post={p}/><nav aria-label="Conteúdos relacionados" style={{padding:"24px 0"}}><h2>Leia também</h2>{data.latest.filter(x=>x.slug!==p.slug&&!x.demo).map(x=><p key={x.id}><a href={"/noticia/"+x.slug}>{x.title}</a></p>)}</nav></CafeLayout>;}
