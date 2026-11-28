import {createFileRoute,notFound} from "@tanstack/react-router";
import {NewsLayout,NewsArticle} from "@/components/news";
import {news} from "@/lib/news";
export const Route=createFileRoute("/noticia/$slug")({loader:({params})=>{const story=news.find(n=>n.slug===params.slug);if(!story)throw notFound();return story;},head:({loaderData:s})=>({meta:[{title:(s?.title??"Artigo")+" | LovAcademy Notícias"},{name:"description",content:s?.body[0]??""},{property:"og:title",content:s?.title??"LovAcademy"},{property:"og:description",content:s?.body[0]??""},{property:"og:type",content:"article"},{name:"twitter:card",content:"summary"}]}),component:Page});
function Page(){const story=Route.useLoaderData();return <NewsLayout active={story.topic} reading><NewsArticle story={story}/></NewsLayout>;}
