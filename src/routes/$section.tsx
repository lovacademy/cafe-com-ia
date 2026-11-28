
import { createFileRoute, notFound } from "@tanstack/react-router";
import { SectionPage, sectionNames } from "@/components/pulse";
export const Route=createFileRoute("/$section")({
 validateSearch:(s:Record<string,unknown>)=>({q:typeof s["q"]==="string"?s["q"] as string:"",tipo:typeof s["tipo"]==="string"?s["tipo"] as string:""}),
 loader:({params})=>{if(!Object.prototype.hasOwnProperty.call(sectionNames,params.section))throw notFound();return params.section;},
 head:({loaderData:s})=>({meta:s?[{title:sectionNames[s]+" | LovAcademy Pulse"},...(["login","studio","cadastro","configuracoes","historico","chat","chamadas","notificacoes","seguindo"].includes(s)?[{name:"robots",content:"noindex"}]:[])]:[]}),
 component:Section,
});
function Section(){const section=Route.useLoaderData();const s=Route.useSearch();return <SectionPage key={section+JSON.stringify(s)} section={section} query={s.q} kind={s.tipo}/>;}
