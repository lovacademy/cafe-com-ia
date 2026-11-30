import {createFileRoute,stripSearchParams} from "@tanstack/react-router";
import {CafeLayout,Timeline,SearchBox,Article,Daily,Saved,Contact} from "@/components/cafe";
import {feed,latest,getPost,getEdition,topics,topicName,pageSize} from "@/lib/cafe";
import {parseSearch} from "@/lib/news";

export const Route=createFileRoute("/")({validateSearch:parseSearch,search:{middlewares:[stripSearchParams({page:1,q:""})]},loaderDeps:({search})=>search,loader:async({deps})=>{const [posts,recent]=await Promise.all([feed("feed","",deps.q,(deps.page-1)*pageSize),latest()]);return {posts,latest:recent};},head:()=>({links:[{rel:"canonical",href:"https://cafecomia.cc/"}],meta:[{name:"robots",content:"index, follow, max-image-preview:large"},{title:"Café com IA | Sua Dose Diária de IA"},{name:"description",content:"Sua dose diária de inteligência artificial: notícias rápidas, atualizações e novidades sobre ChatGPT, Claude, Lovable, Codex, Gemini e outras IAs."}]}),component:Page});
function Page(){const data=Route.useLoaderData();const {page,q}=Route.useSearch();return <CafeLayout active="/" latest={data.latest}><Timeline key={page+":"+q} initial={data.posts} query={q} mode="feed" startOffset={(page-1)*pageSize} /></CafeLayout>;}
