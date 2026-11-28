import {createFileRoute} from "@tanstack/react-router";
import {NewsLayout} from "@/components/news";
export const Route=createFileRoute("/sobre")({head:()=>({meta:[{title:"Sobre | LovAcademy Notícias"}]}),component:Page});
function Page(){return <NewsLayout active="sobre"><div className="gn-reader"><article className="gn-article"><h1>Inteligência artificial em pequenas doses.</h1><div className="gn-article-text"><p>A LovAcademy reúne conteúdos curtos para ajudar você a entender e utilizar ferramentas de inteligência artificial, sem precisar criar uma conta.</p><p>Esta é uma prévia editorial. Os conteúdos são exemplos de leitura, não anúncios de lançamentos recentes.</p></div><a className="gn-tag" href="/">Voltar ao início</a></article></div></NewsLayout>;}
