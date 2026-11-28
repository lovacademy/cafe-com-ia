import { createFileRoute, notFound } from "@tanstack/react-router";
import { EditorialLayout, Feed } from "@/components/editorial";
import { getSearch, topics } from "@/lib/editorial";
export const Route = createFileRoute("/topico/$slug")({
  validateSearch:getSearch,
  loader:({params})=>{const topic=topics.find(t=>t.slug===params.slug);if(!topic)throw notFound();return topic;},
  head:({loaderData})=>({meta:[{title:"#"+(loaderData?.name??"Assunto")+" | LovAcademy"},{name:"description",content:"Publicações e conhecimento sobre "+(loaderData?.name??"inteligência artificial")+"."},{property:"og:title",content:"#"+(loaderData?.name??"Assunto")+" | LovAcademy"},{property:"og:description",content:"Explore as leituras da LovAcademy sobre "+(loaderData?.name??"inteligência artificial")+"."},{property:"og:type",content:"website"},{name:"twitter:card",content:"summary"}]}),
  component:TopicPage,
});
function TopicPage(){const topic=Route.useLoaderData();const {page,q}=Route.useSearch();return <EditorialLayout active={topic.slug} query={q}><Feed key={topic.slug+":"+page+":"+q} topic={topic.slug} page={page} q={q}/></EditorialLayout>;}
