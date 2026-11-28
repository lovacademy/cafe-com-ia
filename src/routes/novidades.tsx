import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import { EditorialLayout, Feed } from "@/components/editorial";
import { getSearch } from "@/lib/editorial";
export const Route=createFileRoute('/novidades')({
 validateSearch:(s:Record<string,unknown>):{page?:number;q?:string;buscar?:boolean}=>({...getSearch(s),buscar:s['buscar']===true||s['buscar']==='true'}),
 head:()=>({meta:[{title:'Novidades e publicações de IA | LovAcademy'},{name:'description',content:'Explore a prévia editorial da LovAcademy: leituras sobre ferramentas, boas práticas e inteligência artificial.'},{property:'og:title',content:'Novidades e publicações de IA | LovAcademy'},{property:'og:description',content:'Leituras sobre ferramentas, boas práticas e inteligência artificial na prévia editorial da LovAcademy.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary'}]}),
 component:NewsPage,
});
function NewsPage(){const {page=1,q='',buscar=false}=Route.useSearch();useEffect(()=>{if(buscar)document.querySelector<HTMLInputElement>('.ed-search input')?.focus();},[buscar]);return <EditorialLayout active="noticias" query={q}><Feed key={page+':'+q} page={page} q={q}/></EditorialLayout>;}
