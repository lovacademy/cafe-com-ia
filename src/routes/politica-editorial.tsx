import {createFileRoute} from "@tanstack/react-router";
import {CafeLayout} from "@/components/cafe";
import {CafeLegal} from "@/components/cafe-legal";
import {latest} from "@/lib/cafe";
export const Route=createFileRoute("/politica-editorial")({loader:()=>latest(),head:()=>({meta:[{title:"Política Editorial e Uso de IA | Café com IA"},{name:"description",content:"Transparência sobre a produção das notícias do Café com IA."}]}),component:Page});
function Page(){return <CafeLayout latest={Route.useLoaderData()}><CafeLegal slug="politica-editorial"/></CafeLayout>;}
