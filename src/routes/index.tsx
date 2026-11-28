
import { createFileRoute } from "@tanstack/react-router";
import { Feed } from "@/components/pulse";
export const Route=createFileRoute("/")({
 validateSearch:(s:Record<string,unknown>)=>({destaques:s["destaques"]===1||s["destaques"]==="1",q:typeof s["q"]==="string"?s["q"] as string:"",topico:typeof s["topico"]==="string"?s["topico"] as string:"",tipo:typeof s["tipo"]==="string"?s["tipo"] as string:"",explorar:s["explorar"]===1||s["explorar"]==="1",topicos:s["topicos"]===1||s["topicos"]==="1"}),
 head:()=>({meta:[{title:"Pulse | LovAcademy — O pulso da inteligência artificial"},{name:"description",content:"Descubra ideias, dicas e tutoriais sobre inteligência artificial, ferramentas e desenvolvimento."}]}),
 component:Index,
});
function Index(){const s=Route.useSearch();return <Feed key={JSON.stringify(s)} featured={s.destaques} query={s.q} topic={s.topico} kind={s.tipo} explore={s.explorar} showTopics={s.topicos}/>;}
