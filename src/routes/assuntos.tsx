import {createFileRoute} from "@tanstack/react-router";
import {CafeLayout,Timeline,SearchBox,Article,Daily,Saved,Contact} from "@/components/cafe";
import {feed,latest,getPost,getEdition,topics,topicName,pageSize} from "@/lib/cafe";
import {parseSearch} from "@/lib/news";

export const Route=createFileRoute("/assuntos")({validateSearch:parseSearch,loaderDeps:({search})=>search,loader:()=>latest(),head:()=>({meta:[{title:"Assuntos | Café com IA"},{name:"description",content:"Inteligência artificial em pequenas doses."}]}),component:Page});
function Page(){const data=Route.useLoaderData();const {page,q}=Route.useSearch();return <CafeLayout active="/assuntos" latest={data}><h1 className="cafe-heading">Assuntos</h1><SearchBox/>{topics.map(t=><a key={t.slug} href={"/topico/"+t.slug}>#{t.name}</a>)}</CafeLayout>;}
