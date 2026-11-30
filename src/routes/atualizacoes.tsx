import {createFileRoute} from "@tanstack/react-router";
import {CafeLayout,Timeline} from "@/components/cafe";
import {feed,latest,pageSize} from "@/lib/cafe";
import {parseSearch} from "@/lib/news";
export const Route=createFileRoute("/atualizacoes")({validateSearch:parseSearch,loaderDeps:({search})=>search,loader:async({deps})=>{const [posts,recent]=await Promise.all([feed("updates","",deps.q,(deps.page-1)*pageSize),latest()]);return {posts,latest:recent};},head:()=>({links:[{rel:"canonical",href:"https://cafecomia.cc/atualizacoes"}],meta:[{name:"robots",content:"index, follow, max-image-preview:large"},{title:"Atualizações | Café com IA"},{name:"description",content:"Novidades oficiais, lançamentos, novos recursos e changelogs das plataformas de inteligência artificial."}]}),component:Page});
function Page(){const data=Route.useLoaderData();const {page,q}=Route.useSearch();return <CafeLayout active="/atualizacoes" latest={data.latest}><Timeline key={page+":"+q} initial={data.posts} query={q} mode="updates" startOffset={(page-1)*pageSize}/></CafeLayout>;}
