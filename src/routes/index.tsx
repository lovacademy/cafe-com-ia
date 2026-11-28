import { createFileRoute } from "@tanstack/react-router";
import { EditorialLayout, Feed } from "@/components/editorial";
import { EditorialHome } from "@/components/home";
import { getSearch } from "@/lib/editorial";
type HomeSearch={page?:number;q?:string;view?:string;context?:string;conversa?:boolean};
export const Route = createFileRoute("/")({
 validateSearch:(s:Record<string,unknown>):HomeSearch=>({...getSearch(s),view:s['view']==='noticias'?'noticias':'descobrir',context:typeof s['context']==='string'?s['context']:'',conversa:s['conversa']===true||s['conversa']==='true'}),
 head:()=>({meta:[{title:'LovAcademy — Inteligência artificial, sem ruído.'},{name:'description',content:'Ideias, ferramentas e boas perguntas. Explore o editorial de IA da LovAcademy e descubra sua próxima leitura.'},{property:'og:title',content:'LovAcademy — Inteligência artificial, sem ruído.'},{property:'og:description',content:'Ideias, ferramentas e boas perguntas. O essencial para entender e criar com IA.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary'}]}),
 component:Index,
});
function Index(){const {page=1,q='',view='descobrir',context='',conversa=false}=Route.useSearch();const news=view==='noticias'||page>1;return news?<EditorialLayout active="noticias" query={q}><Feed key={page+':'+q} page={page} q={q}/></EditorialLayout>:<EditorialLayout discovery><EditorialHome key={q+':'+context} initial={q} context={context} requestConversation={conversa}/></EditorialLayout>;}
