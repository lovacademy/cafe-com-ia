import {createFileRoute,notFound} from "@tanstack/react-router";
import {CafeLayout,Timeline,SearchBox,Article,Daily,Saved,Contact} from "@/components/cafe";
import {feed,latest,getPost,getEdition,topics,topicName,pageSize} from "@/lib/cafe";
import {parseSearch} from "@/lib/news";

export const Route=createFileRoute("/topico/$slug")({validateSearch:parseSearch,loaderDeps:({search})=>search,loader:async({params,deps})=>{if(!topics.some(t=>t.slug===params.slug))throw notFound();const [posts,recent]=await Promise.all([feed("latest",params.slug,deps.q,(deps.page-1)*pageSize),latest()]);return {topic:params.slug,posts,latest:recent};},head:()=>({meta:[{title:"Categoria | Café com IA"},{name:"description",content:"Inteligência artificial em pequenas doses."}]}),component:Page});
function Page(){const data=Route.useLoaderData();const {page,q}=Route.useSearch();return <CafeLayout active="/explorar" latest={data.latest}><Timeline key={data.topic+":"+page+":"+q} initial={data.posts} topic={data.topic} query={q} mode="latest" startOffset={(page-1)*pageSize} heading={"#"+topicName(data.topic)}/></CafeLayout>;}
