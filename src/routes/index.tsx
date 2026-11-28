import { createFileRoute } from "@tanstack/react-router";
import { EditorialLayout, Feed } from "@/components/editorial";
import { getSearch } from "@/lib/editorial";
export const Route = createFileRoute("/")({
  validateSearch: getSearch,
  head: () => ({meta:[{title:"LovAcademy — Inteligência artificial em pequenas doses"},{name:"description",content:"Notícias e conhecimento sobre inteligência artificial, em poucos minutos."},{property:"og:title",content:"LovAcademy — Inteligência artificial em pequenas doses"},{property:"og:description",content:"Notícias e conhecimento sobre inteligência artificial, em poucos minutos."}]}),
  component: Index,
});
function Index(){const {page,q}=Route.useSearch();return <EditorialLayout query={q}><Feed key={page+":"+q} page={page} q={q}/></EditorialLayout>;}
