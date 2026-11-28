import {createFileRoute} from "@tanstack/react-router";
import {CafeLayout,Timeline,SearchBox,Article,Daily,Saved,Contact} from "@/components/cafe";
import {feed,latest,getPost,getEdition,topics,topicName,pageSize} from "@/lib/cafe";
import {parseSearch} from "@/lib/news";
import {CafeAdmin} from "@/components/cafe-admin";
export const Route=createFileRoute("/admin")({validateSearch:parseSearch,loaderDeps:({search})=>search,loader:()=>latest(),head:()=>({meta:[{title:"Administração | Café com IA"},{name:"description",content:"Inteligência artificial em pequenas doses."}]}),component:Page});
function Page(){const data=Route.useLoaderData();const {page,q}=Route.useSearch();return <CafeLayout latest={data}><CafeAdmin/></CafeLayout>;}
