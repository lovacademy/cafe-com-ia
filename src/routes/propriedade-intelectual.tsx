import {createFileRoute} from "@tanstack/react-router";
import {CafeLayout} from "@/components/cafe";
import {CafeLegal} from "@/components/cafe-legal";
import {latest} from "@/lib/cafe";
export const Route=createFileRoute("/propriedade-intelectual")({loader:()=>latest(),head:()=>({meta:[{title:"Propriedade Intelectual e Direitos Autorais | Café com IA"},{name:"description",content:"Como respeitamos os materiais editoriais e os direitos de terceiros."}]}),component:Page});
function Page(){return <CafeLayout latest={Route.useLoaderData()}><CafeLegal slug="propriedade-intelectual"/></CafeLayout>;}
