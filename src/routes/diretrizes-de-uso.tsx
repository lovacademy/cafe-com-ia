import {createFileRoute} from "@tanstack/react-router";
import {CafeLayout} from "@/components/cafe";
import {CafeLegal} from "@/components/cafe-legal";
import {latest} from "@/lib/cafe";
export const Route=createFileRoute("/diretrizes-de-uso")({loader:()=>latest(),head:()=>({meta:[{title:"Diretrizes de Uso | Café com IA"},{name:"description",content:"Regras para uma experiência de leitura segura e respeitosa."}]}),component:Page});
function Page(){return <CafeLayout latest={Route.useLoaderData()}><CafeLegal slug="diretrizes-de-uso"/></CafeLayout>;}
