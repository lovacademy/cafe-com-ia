import {useState} from "react";
import {Play} from "lucide-react";
import {VideoPlayer} from "./video-player";
import type {Post} from "@/lib/cafe";
export function CafeVideo({post}:{post:Post}){
 const [loaded,setLoaded]=useState(false);
 const id=post.youtube_id;
 if(id&&/^[A-Za-z0-9_-]{11}$/.test(id))return <section className="cafe-video-wrap" data-no-pull aria-label="Vídeo da publicação"><div className="cafe-video">
 {loaded?<iframe title={post.title} src={"https://www.youtube-nocookie.com/embed/"+id+"?autoplay=1&rel=0"} allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" loading="lazy"/>:<button type="button" className="cafe-video-poster" onClick={()=>setLoaded(true)} aria-label="Carregar vídeo do YouTube">{post.image_url&&<img src={post.image_url} alt="" loading="lazy" decoding="async"/>}<span className="cafe-video-play"><Play size={27} fill="currentColor"/></span><span className="cafe-video-label">Assistir ao vídeo no YouTube</span></button>}</div>
 <a className="cafe-read" href={"https://www.youtube.com/watch?v="+id} target="_blank" rel="noopener noreferrer">Abrir no YouTube</a></section>;
 if(post.video_url)return <VideoPlayer src={post.video_url} poster={post.image_url??undefined}/>;
 return null;
}
