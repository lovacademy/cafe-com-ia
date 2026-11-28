import {createFileRoute} from "@tanstack/react-router";
import {CafeLayout,Timeline,SearchBox,Article,Daily,Saved,Contact} from "@/components/cafe";
import {feed,latest,getPost,getEdition,topics,topicName,pageSize} from "@/lib/cafe";
import {parseSearch} from "@/lib/news";
import {useAuth} from "@/components/cafe";import {useState} from "react";import {api} from "@/lib/cafe";function Unsubscribe(){const auth=useAuth();const [message,setMessage]=useState("");return <><h1 className="cafe-heading">Cancelar newsletter</h1>{auth.session?<button className="cafe-primary" onClick={()=>void api("unsubscribe").then(()=>setMessage("Assinatura cancelada.")).catch(e=>setMessage(e.message))}>Confirmar cancelamento</button>:<button className="cafe-primary" onClick={()=>auth.open()}>Verificar meu e-mail</button>}{message&&<p role="status">{message}</p>}</>;}
export const Route=createFileRoute("/cancelar-newsletter")({validateSearch:parseSearch,loaderDeps:({search})=>search,loader:()=>latest(),head:()=>({meta:[{title:"Cancelar newsletter | Café com IA"},{name:"description",content:"Inteligência artificial em pequenas doses."}]}),component:Page});
function Page(){const data=Route.useLoaderData();const {page,q}=Route.useSearch();return <CafeLayout latest={data}><Unsubscribe/></CafeLayout>;}
