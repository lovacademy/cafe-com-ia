import {createFileRoute} from "@tanstack/react-router";
import {CafeLayout,Timeline,SearchBox,Article,Daily,Saved,Contact} from "@/components/cafe";
import {feed,latest,getPost,getEdition,topics,topicName,pageSize} from "@/lib/cafe";
import {parseSearch} from "@/lib/news";

export const Route=createFileRoute("/em-alta")({validateSearch:parseSearch,loaderDeps:({search})=>search,loader:async({deps})=>{const [posts,recent]=await Promise.all([feed("trending","",deps.q,(deps.page-1)*pageSize),latest()]);return {posts,latest:recent};},head:()=>({links:[{rel:"canonical",href:"https://cafecomia.cc/em-alta"}],meta:[{name:"robots",content:"index, follow, max-image-preview:large"},{title:"Em alta | Café com IA"},{name:"description",content:"Inteligência artificial em pequenas doses."}]}),component:Page});
function Page(){const data=Route.useLoaderData();const {page,q}=Route.useSearch();return <CafeLayout active="/em-alta" latest={data.latest}><Timeline key={page+":"+q} initial={data.posts} query={q} mode="trending" startOffset={(page-1)*pageSize}/></CafeLayout>;}
