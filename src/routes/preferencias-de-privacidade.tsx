import {createFileRoute} from "@tanstack/react-router";
import {CafeLayout} from "@/components/cafe";
import {CafeLegal} from "@/components/cafe-legal";
import {latest} from "@/lib/cafe";
export const Route=createFileRoute("/preferencias-de-privacidade")({loader:()=>latest(),head:()=>({meta:[{title:"Preferências de Privacidade | Café com IA"},{name:"description",content:"Gerencie escolhas de cookies e comunicações em um só lugar."}]}),component:Page});
function Page(){return <CafeLayout latest={Route.useLoaderData()}><CafeLegal slug="preferencias-de-privacidade"/></CafeLayout>;}
