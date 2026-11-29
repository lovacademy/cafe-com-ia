import {createFileRoute,redirect,stripSearchParams} from "@tanstack/react-router";
import {parseSearch} from "@/lib/news";

// Temporarily hidden; keep old links and search terms functional until Explore returns.
export const Route=createFileRoute("/explorar")({
 validateSearch:parseSearch,
 search:{middlewares:[stripSearchParams({page:1,q:""})]},
 beforeLoad:({search})=>{throw redirect({to:"/",search:{page:search.page,q:search.q},replace:true,statusCode:302});},
});
