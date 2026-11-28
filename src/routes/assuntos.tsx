import {createFileRoute} from "@tanstack/react-router";
import {NewsLayout,TopicIndex} from "@/components/news";
export const Route=createFileRoute("/assuntos")({head:()=>({meta:[{title:"Assuntos | LovAcademy Notícias"}]}),component:Page});
function Page(){return <NewsLayout active="assuntos"><TopicIndex/></NewsLayout>;}
