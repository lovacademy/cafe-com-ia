import {createFileRoute,notFound} from "@tanstack/react-router";
import {NewsLayout,NewsFeed} from "@/components/news";
import {parseSearch,topics} from "@/lib/news";
export const Route=createFileRoute("/topico/$slug")({validateSearch:parseSearch,loader:({params})=>{const t=topics.find(t=>t.slug===params.slug);if(!t)throw notFound();return t;},head:({loaderData:t})=>({meta:[{title:(t?.name??"Assunto")+" | LovAcademy Notícias"},{name:"description",content:"Leituras rápidas sobre "+(t?.name??"IA")+"."}]}),component:Page});
function Page(){const t=Route.useLoaderData();const {page,q}=Route.useSearch();return <NewsLayout active={t.slug} query={q}><NewsFeed key={t.slug+":"+page+":"+q} topic={t.slug} page={page} q={q}/></NewsLayout>;}
