import {createFileRoute} from "@tanstack/react-router";
import {CafeLayout} from "@/components/cafe";
import {NewsletterCancellation} from "@/components/cafe-legal";
import {latest} from "@/lib/cafe";
import {parseSearch} from "@/lib/news";
export const Route=createFileRoute("/cancelar-newsletter")({validateSearch:parseSearch,loaderDeps:({search})=>search,loader:()=>latest(),head:()=>({meta:[{title:"Cancelar newsletter | Café com IA"},{name:"description",content:"Cancelar a assinatura da newsletter Café com IA."}]}),component:Page});
function Page(){return <CafeLayout latest={Route.useLoaderData()}><div className="cafe-legal-page"><h1 className="cafe-heading">Cancelar newsletter</h1><NewsletterCancellation/></div></CafeLayout>;}
