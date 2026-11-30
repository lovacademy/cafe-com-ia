import {createFileRoute} from "@tanstack/react-router";
import {CafeAdmin} from "@/components/cafe-admin";
export const Route=createFileRoute("/backend/admin")({head:()=>({meta:[{title:"Administração | Café com IA"},{name:"robots",content:"noindex, nofollow"}]}),component:()=> <CafeAdmin/>});
