import {createFileRoute} from "@tanstack/react-router";
import {CafeLayout} from "@/components/cafe";
import {CafeLegal} from "@/components/cafe-legal";
import {latest} from "@/lib/cafe";
export const Route=createFileRoute("/seguranca")({loader:()=>latest(),head:()=>({meta:[{title:"Segurança e Acesso à Conta | Café com IA"},{name:"description",content:"Proteja sua conta e saiba como comunicar problemas."}]}),component:Page});
function Page(){return <CafeLayout latest={Route.useLoaderData()}><CafeLegal slug="seguranca"/></CafeLayout>;}
