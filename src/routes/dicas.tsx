import {createFileRoute} from "@tanstack/react-router";
import {CafeLayout,Timeline} from "@/components/cafe";
import {feed,latest,pageSize} from "@/lib/cafe";
import {parseSearch} from "@/lib/news";
export const Route=createFileRoute("/dicas")({validateSearch:parseSearch,loaderDeps:({search})=>search,loader:async({deps})=>{const [posts,recent]=await Promise.all([feed("tips","",deps.q,(deps.page-1)*pageSize),latest()]);return {posts,latest:recent};},head:()=>({links:[{rel:"canonical",href:"https://cafecomia.cc/dicas"}],meta:[{name:"robots",content:"index, follow, max-image-preview:large"},{title:"Dicas | Café com IA"},{name:"description",content:"Dicas práticas, tutoriais rápidos e maneiras de aproveitar melhor as ferramentas de inteligência artificial."}]}),component:Page});
function Page(){const data=Route.useLoaderData();const {page,q}=Route.useSearch();return <CafeLayout active="/dicas" latest={data.latest}><Timeline key={page+":"+q} initial={data.posts} query={q} mode="tips" startOffset={(page-1)*pageSize}/></CafeLayout>;}
