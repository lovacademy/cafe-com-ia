import {createFileRoute} from "@tanstack/react-router";
import {NewsLayout,NewsFeed} from "@/components/news";
import {parseSearch} from "@/lib/news";
export const Route=createFileRoute("/novidades")({validateSearch:parseSearch,head:()=>({meta:[{title:"Manchetes | LovAcademy Notícias"},{name:"description",content:"Explore publicações rápidas sobre inteligência artificial."}]}),component:Page});
function Page(){const {page,q}=Route.useSearch();return <NewsLayout active="manchetes" query={q}><NewsFeed key={page+":"+q} page={page} q={q}/></NewsLayout>;}
