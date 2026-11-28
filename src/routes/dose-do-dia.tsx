import {createFileRoute} from "@tanstack/react-router";
import {CafeLayout,Timeline,SearchBox,Article,Daily,Saved,Contact} from "@/components/cafe";
import {feed,latest,getPost,getEdition,topics,topicName,pageSize} from "@/lib/cafe";
import {parseSearch} from "@/lib/news";

export const Route=createFileRoute("/dose-do-dia")({validateSearch:parseSearch,loaderDeps:({search})=>search,loader:async()=>{const [recent,edition]=await Promise.all([latest(),getEdition()]);return {latest:recent,edition};},head:()=>({meta:[{title:"Dose do dia | Café com IA"},{name:"description",content:"Inteligência artificial em pequenas doses."}]}),component:Page});
function Page(){const data=Route.useLoaderData();const {page,q}=Route.useSearch();return <CafeLayout active="/dose-do-dia" latest={data.latest}><Daily edition={data.edition}/></CafeLayout>;}
