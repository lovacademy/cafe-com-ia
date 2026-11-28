import {createFileRoute} from "@tanstack/react-router";
import {CafeLayout} from "@/components/cafe";
import {CafeLegal} from "@/components/cafe-legal";
import {latest} from "@/lib/cafe";
export const Route=createFileRoute("/politica-newsletter")({loader:()=>latest(),head:()=>({meta:[{title:"Política da Newsletter | Café com IA"},{name:"description",content:"Informações sobre inscrição e recebimento da Dose do dia."}]}),component:Page});
function Page(){return <CafeLayout latest={Route.useLoaderData()}><CafeLegal slug="politica-newsletter"/></CafeLayout>;}
