import { createFileRoute } from "@tanstack/react-router";
import { EditorialLayout } from "@/components/editorial";
import { TopicExplorer } from "@/components/home";
export const Route=createFileRoute('/assuntos')({head:()=>({meta:[{title:'Assuntos e ferramentas de IA | LovAcademy'},{name:'description',content:'Explore leituras sobre Lovable, ChatGPT, Claude, Codex, Gemini e outras ferramentas de IA.'},{property:'og:title',content:'Assuntos e ferramentas de IA | LovAcademy'},{property:'og:description',content:'Encontre as leituras da LovAcademy por ferramenta e assunto.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary'}]}),component:TopicsPage});
function TopicsPage(){return <EditorialLayout active="assuntos"><TopicExplorer standalone/></EditorialLayout>;}
