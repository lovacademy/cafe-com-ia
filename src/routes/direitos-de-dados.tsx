import {createFileRoute} from "@tanstack/react-router";
import {CafeLayout} from "@/components/cafe";
import {CafeLegal} from "@/components/cafe-legal";
import {latest} from "@/lib/cafe";
export const Route=createFileRoute("/direitos-de-dados")({loader:()=>latest(),head:()=>({meta:[{title:"Direitos de Dados e LGPD | Café com IA"},{name:"description",content:"Saiba como exercer seus direitos em relação aos dados pessoais."}]}),component:Page});
function Page(){return <CafeLayout latest={Route.useLoaderData()}><CafeLegal slug="direitos-de-dados"/></CafeLayout>;}
