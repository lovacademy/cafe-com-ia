
import { createFileRoute, notFound } from "@tanstack/react-router";
import { PostPage } from "@/components/pulse";
import { posts } from "@/lib/pulse";
export const Route = createFileRoute("/publicacao/$slug")({
 loader:({params})=>{const post=posts.find(p=>p.slug===params.slug);if(!post)throw notFound();return post;},
 head:({loaderData:p})=>({meta:p?[{title:p.title+" | LovAcademy Pulse"},{name:"description",content:p.body.slice(0,155)},{property:"og:title",content:p.title},{property:"og:description",content:p.body.slice(0,155)},{property:"og:type",content:"article"},{property:"article:published_time",content:p.date}]:[]}),
 component:Publication,
});
function Publication(){const post=Route.useLoaderData();return <PostPage key={post.slug} post={post}/>;}
