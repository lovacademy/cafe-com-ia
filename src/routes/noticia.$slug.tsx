import {createFileRoute,notFound} from "@tanstack/react-router";
import {CafeLayout,Article} from "@/components/cafe";
import {getPost,latest} from "@/lib/cafe";
export const Route=createFileRoute("/noticia/$slug")({loader:async({params})=>{const post=await getPost(params.slug);if(!post)throw notFound();return {post,latest:await latest()};},head:({loaderData:d})=>({meta:[{title:(d?.post.title??"Artigo")+" | Café com IA"},{name:"description",content:d?.post.summary??""},{property:"og:title",content:d?.post.title??"Café com IA"},{property:"og:description",content:d?.post.summary??""},{property:"og:type",content:"article"},...(d?.post.image_url?.startsWith("https://")?[{property:"og:image",content:d.post.image_url}]:[])]}),component:Page});
function Page(){const data=Route.useLoaderData();return <CafeLayout latest={data.latest}><Article post={data.post}/></CafeLayout>;}
