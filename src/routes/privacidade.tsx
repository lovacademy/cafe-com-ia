import {createFileRoute} from "@tanstack/react-router";
import {CafeLayout} from "@/components/cafe";
import {CafeLegal} from "@/components/cafe-legal";
import {latest} from "@/lib/cafe";
export const Route=createFileRoute("/privacidade")({loader:()=>latest(),head:()=>({meta:[{title:"Política de Privacidade | Café com IA"},{name:"description",content:"Entenda como o Café com IA utiliza informações pessoais para oferecer notícias, acesso à conta e newsletter."}]}),component:Page});
function Page(){return <CafeLayout latest={Route.useLoaderData()}><CafeLegal slug="privacidade"/></CafeLayout>;}
