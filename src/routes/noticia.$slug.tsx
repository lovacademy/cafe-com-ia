import { createFileRoute, notFound } from "@tanstack/react-router";
import { Article, EditorialLayout } from "@/components/editorial";
import { stories } from "@/lib/editorial";
export const Route=createFileRoute("/noticia/$slug")({
  loader:({params})=>{const story=stories.find(s=>s.slug===params.slug);if(!story)throw notFound();return story;},
  head:({loaderData:s})=>({meta:[{title:(s?.title??"Publicação")+" | LovAcademy"},{name:"description",content:s?.summary??"Editorial LovAcademy"},{property:"og:title",content:s?.title??"Publicação | LovAcademy"},{property:"og:description",content:s?.summary??"Leituras do editorial LovAcademy."},{property:"og:type",content:"article"},{name:"twitter:card",content:s?.image?.url.startsWith("https://")?"summary_large_image":"summary"},...(s?.image?.url.startsWith("https://")?[{property:"og:image",content:s.image.url},{name:"twitter:image",content:s.image.url}]:[])]}),
  component:ArticlePage,
});
function ArticlePage(){const story=Route.useLoaderData();return <EditorialLayout active="artigo"><Article story={story}/></EditorialLayout>;}
