import {createFileRoute} from "@tanstack/react-router";
import {NewsLayout,NewsFeed} from "@/components/news";
import {parseSearch} from "@/lib/news";
export const Route=createFileRoute("/")({validateSearch:parseSearch,head:()=>({meta:[{title:"LovAcademy Notícias — Inteligência artificial em pequenas doses"},{name:"description",content:"Leia notícias e guias rápidos sobre inteligência artificial."}]}),component:Home});
function Home(){const {page,q}=Route.useSearch();return <NewsLayout active="inicio" query={q}><NewsFeed key={page+":"+q} page={page} q={q} home={!q}/></NewsLayout>;}
