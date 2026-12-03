import {createFileRoute,notFound} from "@tanstack/react-router";
import {CafeAdmin} from "@/components/cafe-admin";
const sections=new Set(["artigos","guias","biblioteca","instagram","radar","newsletter","inscritos","perfis","usuarios","comentarios"]);
export const Route=createFileRoute("/backend/admin_/$section")({beforeLoad:({params})=>{if(!sections.has(params.section))throw notFound();},head:()=>({meta:[{title:"Administração | Café com IA"},{name:"robots",content:"noindex, nofollow"}]}),component:Page});
function Page(){const {section}=Route.useParams();return <CafeAdmin key={section} section={section}/>;}
