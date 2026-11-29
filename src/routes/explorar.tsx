import {createFileRoute,redirect,stripSearchParams} from "@tanstack/react-router";
import {CafeLayout,Timeline,SearchBox,Article,Daily,Saved,Contact} from "@/components/cafe";
import {feed,latest,getPost,getEdition,topics,topicName,pageSize} from "@/lib/cafe";
import {parseSearch} from "@/lib/news";

export const Route=createFileRoute("/explorar")({validateSearch:parseSearch,search:{middlewares:[stripSearchParams({page:1,q:""})]},/* Temporary redirect; remove beforeLoad to restore Explore. */beforeLoad:({search})=>{throw redirect({to:"/",search:{page:search.page,q:search.q},replace:true,statusCode:302});},loaderDeps:({search})=>search,loader:async({deps})=>{if(deps.page===1&&!deps.q){const posts=await feed("latest","",deps.q,(deps.page-1)*pageSize);return {posts,latest:posts.slice(0,3)};}const [posts,recent]=await Promise.all([feed("latest","",deps.q,(deps.page-1)*pageSize),latest()]);return {posts,latest:recent};},head:()=>({meta:[{title:"Explorar | Café com IA"},{name:"description",content:"Inteligência artificial em pequenas doses."}]}),component:Page});
function Page(){const data=Route.useLoaderData();const {page,q}=Route.useSearch();return <CafeLayout active="/explorar" latest={data.latest}><Timeline key={page+":"+q} initial={data.posts} query={q} mode="latest" startOffset={(page-1)*pageSize}/></CafeLayout>;}
