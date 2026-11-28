import {createFileRoute} from "@tanstack/react-router";
import {CafeLayout,Timeline,SearchBox,Article,Daily,Saved,Contact} from "@/components/cafe";
import {feed,latest,getPost,getEdition,topics,topicName,pageSize} from "@/lib/cafe";
import {parseSearch} from "@/lib/news";

export const Route=createFileRoute("/sobre")({validateSearch:parseSearch,loaderDeps:({search})=>search,loader:()=>latest(),head:()=>({meta:[{title:"Sobre Nós | Café com IA"},{name:"description",content:"Inteligência artificial em pequenas doses."}]}),component:Page});
function Page(){const data=Route.useLoaderData();const {page,q}=Route.useSearch();return <CafeLayout active="/sobre" latest={data}><h1 className="cafe-heading">Sobre Nós</h1><article className="cafe-body"><p>O Café com IA é uma iniciativa da LovAcademy para tornar a inteligência artificial parte da sua rotina. Reunimos notícias, novidades e descobertas em pequenas doses, sem complicação.</p><p>Nosso objetivo é ajudar você a acompanhar o que realmente importa no tempo de um café. Conteúdos da equipe LovAcademy são identificados pelo nosso perfil; conteúdos automatizados, pelo perfil Café com IA.</p><p>Você pode ler gratuitamente, sem cadastro. Para curtir e salvar publicações, basta criar uma conta com e-mail confirmado e nome de usuário, sem perfil público.</p></article></CafeLayout>;}
