import { createFileRoute } from "@tanstack/react-router";
import { EditorialLayout, Feed } from "@/components/editorial";
import { Discovery } from "@/components/discovery";
import { getSearch } from "@/lib/editorial";
export const Route = createFileRoute("/")({
  validateSearch: (s:Record<string,unknown>)=>({...getSearch(s),view:s["view"]==="noticias"?"noticias":"descobrir",context:typeof s["context"]==="string"?s["context"]:""}),
  head: () => ({meta:[{title:"LovAcademy — Inteligência artificial em pequenas doses"},{name:"description",content:"Notícias e conhecimento sobre inteligência artificial, em poucos minutos."},{property:"og:title",content:"LovAcademy — Inteligência artificial em pequenas doses"},{property:"og:description",content:"Notícias e conhecimento sobre inteligência artificial, em poucos minutos."}]}),
  component: Index,
});
function Index(){const {page,q,view,context}=Route.useSearch();const news=view==="noticias"||page>1;return news?<EditorialLayout active="noticias" query={q}><Feed key={page+":"+q} page={page} q={q}/></EditorialLayout>:<EditorialLayout discovery query={q}><Discovery key={q+":"+context} initial={q} initialTopic={context}/></EditorialLayout>;}
