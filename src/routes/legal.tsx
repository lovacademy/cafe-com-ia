import {createFileRoute} from "@tanstack/react-router";
import {CafeLayout} from "@/components/cafe";
import {CafeLegal} from "@/components/cafe-legal";
import {latest} from "@/lib/cafe";
export const Route=createFileRoute("/legal")({loader:()=>latest(),head:()=>({meta:[{title:"Central de Privacidade e Termos | Café com IA"},{name:"description",content:"Políticas, direitos e preferências de privacidade do Café com IA."}]}),component:Page});
function Page(){return <CafeLayout latest={Route.useLoaderData()}><CafeLegal /></CafeLayout>;}
