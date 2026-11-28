import {createFileRoute} from "@tanstack/react-router";
import {CafeLayout} from "@/components/cafe";
import {CafeLegal} from "@/components/cafe-legal";
import {latest} from "@/lib/cafe";
export const Route=createFileRoute("/cookies")({loader:()=>latest(),head:()=>({meta:[{title:"Política de Cookies | Café com IA"},{name:"description",content:"Controle o uso de cookies e tecnologias locais no seu navegador."}]}),component:Page});
function Page(){return <CafeLayout latest={Route.useLoaderData()}><CafeLegal slug="cookies"/></CafeLayout>;}
