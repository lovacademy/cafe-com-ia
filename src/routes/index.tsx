import {createFileRoute} from "@tanstack/react-router";
import {CafeLayout,Timeline,SearchBox,Article,Daily,Saved,Contact} from "@/components/cafe";
import {feed,latest,getPost,getEdition,topics,topicName,pageSize} from "@/lib/cafe";
import {parseSearch} from "@/lib/news";

export const Route=createFileRoute("/")({validateSearch:parseSearch,loaderDeps:({search})=>search,loader:async({deps})=>({posts:await feed("feed","",deps.q,(deps.page-1)*pageSize),latest:await latest()}),head:()=>({meta:[{title:"Feed | Café com IA"},{name:"description",content:"Inteligência artificial em pequenas doses."}]}),component:Page});
function Page(){const data=Route.useLoaderData();const {page,q}=Route.useSearch();return <CafeLayout active="/" latest={data.latest}><Timeline key={page+":"+q} initial={data.posts} query={q} mode="feed" startOffset={(page-1)*pageSize} /></CafeLayout>;}
