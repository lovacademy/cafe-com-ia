import {createFileRoute} from "@tanstack/react-router";
import {CafeLayout,Timeline,SearchBox,Article,Daily,Saved,Contact} from "@/components/cafe";
import {feed,latest,getPost,getEdition,topics,topicName,pageSize} from "@/lib/cafe";
import {parseSearch} from "@/lib/news";

export const Route=createFileRoute("/privacidade")({validateSearch:parseSearch,loaderDeps:({search})=>search,loader:()=>latest(),head:()=>({meta:[{title:"Privacidade | Café com IA"},{name:"description",content:"Inteligência artificial em pequenas doses."}]}),component:Page});
function Page(){const data=Route.useLoaderData();const {page,q}=Route.useSearch();return <CafeLayout latest={data}><h1 className="cafe-heading">Privacidade</h1><div className="cafe-body"><p>O e-mail confirmado e o nome de usuário são utilizados para identificar a conta e guardar curtidas e publicações salvas. Não há perfil público de leitores. O acesso pelo Google é opcional; utilizamos o e-mail confirmado para identificar a conta, sem importar o nome ou foto para o perfil do leitor. A newsletter depende de uma inscrição separada e pode ser cancelada.</p><p>Esta página é uma descrição preliminar do tratamento previsto. A política definitiva, prazos de retenção e canal de exercício de direitos serão publicados antes do lançamento.</p><a href="/fale-conosco">Fale conosco</a></div></CafeLayout>;}
