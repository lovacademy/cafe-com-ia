import {createFileRoute} from "@tanstack/react-router";
import {CafeLayout} from "@/components/cafe";
import {CafeLegal} from "@/components/cafe-legal";
import {latest} from "@/lib/cafe";
export const Route=createFileRoute("/termos")({loader:()=>latest(),head:()=>({meta:[{title:"Termos e Condições de Uso | Café com IA"},{name:"description",content:"Regras para leitura, uso da conta e interação com o Café com IA."}]}),component:Page});
function Page(){return <CafeLayout latest={Route.useLoaderData()}><CafeLegal slug="termos"/></CafeLayout>;}
