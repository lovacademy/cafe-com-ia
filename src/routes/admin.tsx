import {createFileRoute,redirect} from "@tanstack/react-router";
export const Route=createFileRoute("/admin")({beforeLoad:()=>{throw redirect({href:"/backend/admin",statusCode:308});}});
