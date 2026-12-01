import {createFileRoute} from "@tanstack/react-router";
import {CafeLayout} from "@/components/cafe";
import {ReaderProfile} from "@/components/cafe-reader-profile";
export const Route=createFileRoute("/perfil")({head:()=>({meta:[{title:"Meu perfil | Café com IA"},{name:"robots",content:"noindex, nofollow"}]}),component:()=> <CafeLayout active="/perfil"><ReaderProfile/></CafeLayout>});