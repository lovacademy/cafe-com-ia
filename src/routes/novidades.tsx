import {createFileRoute} from "@tanstack/react-router";
import {CafeLayout,Timeline,SearchBox,Article,Daily,Saved,Contact} from "@/components/cafe";
import {feed,latest,getPost,getEdition,topics,topicName,pageSize} from "@/lib/cafe";
import {parseSearch} from "@/lib/news";

export const Route=createFileRoute("/novidades")({validateSearch:parseSearch,loaderDeps:({search})=>search,loader:async({deps})=>({posts:await feed("latest","",deps.q,(deps.page-1)*pageSize),latest:await latest()}),head:()=>({meta:[{title:"Últimas atualizações | Café com IA"},{name:"description",content:"Inteligência artificial em pequenas doses."}]}),component:Page});
function Page(){const data=Route.useLoaderData();const {page,q}=Route.useSearch();return <CafeLayout active="/explorar" latest={data.latest}><Timeline key={page+":"+q} initial={data.posts} query={q} mode="latest" startOffset={(page-1)*pageSize} heading="Últimas atualizações"/></CafeLayout>;}
