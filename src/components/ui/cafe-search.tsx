import {useEffect,useRef,useState,type CSSProperties} from "react";
import * as Dialog from "@radix-ui/react-dialog";
import {ArrowUpRight,X} from "lucide-react";
import {CafeIcon} from "@/components/ui/cafe-assets";
import {feed,postHref,topicName,type Post} from "@/lib/cafe";

type Anchor={left:number;top:number;width:number;maxHeight:number};
type SearchState={query:string;status:"loading"|"ready"|"error";posts:Post[]};
export function SearchBox({query="",compact=false}:{query?:string;compact?:boolean}){
 const trigger=useRef<HTMLButtonElement>(null);
 const input=useRef<HTMLInputElement>(null);
 const [open,setOpen]=useState(false);
 const [value,setValue]=useState(query);
 const [anchor,setAnchor]=useState<Anchor|null>(null);
 const [result,setResult]=useState<SearchState>({query:"",status:"loading",posts:[]});
 const term=value.trim();
 function measure(){
  const rect=trigger.current?.getBoundingClientRect();
  if(!rect)return;
  const viewport=window.visualViewport;
  const bottom=(viewport?.offsetTop??0)+(viewport?.height??window.innerHeight);
  const top=Math.max((viewport?.offsetTop??0)+12,Math.min(rect.top,bottom-220));
  setAnchor({left:compact?16:rect.left,top,width:compact?Math.max(0,document.documentElement.clientWidth-32):rect.width,maxHeight:Math.max(160,bottom-top-12)});
 }
 function changeOpen(next:boolean){
  if(next){measure();setValue(query);setResult({query:query.trim(),status:"loading",posts:[]});}
  setOpen(next);
 }
 useEffect(()=>{
  if(!open)return;
  const update=()=>measure();
  window.addEventListener("resize",update);
  window.visualViewport?.addEventListener("resize",update);
  window.visualViewport?.addEventListener("scroll",update);
  return()=>{window.removeEventListener("resize",update);window.visualViewport?.removeEventListener("resize",update);window.visualViewport?.removeEventListener("scroll",update);};
 },[open]);
 useEffect(()=>{
  if(!open)return;
  const controller=new AbortController();
  setResult({query:term,status:"loading",posts:[]});
  const timer=window.setTimeout(async()=>{
   try{
    const posts=await feed("latest","",term,0,controller.signal);
    if(!controller.signal.aborted)setResult({query:term,status:"ready",posts:posts.slice(0,5)});
   }catch{
    if(!controller.signal.aborted)setResult({query:term,status:"error",posts:[]});
   }
  },term?250:0);
  return()=>{window.clearTimeout(timer);controller.abort();};
 },[open,term]);
 const loading=result.query!==term||result.status==="loading";
 const style=anchor?{left:anchor.left,top:anchor.top,width:anchor.width,maxHeight:anchor.maxHeight} satisfies CSSProperties:undefined;
 return <Dialog.Root open={open} onOpenChange={changeOpen}>
  <Dialog.Trigger asChild>
   <button ref={trigger} type="button" className={compact?"cafe-mobile-circle cafe-mobile-search-trigger":"cafe-search cafe-glass-pill cafe-search-trigger"} aria-label="Pesquisar publicações">
    {compact?<CafeIcon name="explorar"/>:<><span className="cafe-search-icon"><CafeIcon name="explorar"/></span><span className="cafe-search-trigger-text">{query||"Um café e uma pesquisa..."}</span></>}
   </button>
  </Dialog.Trigger>
  <Dialog.Portal>
   <Dialog.Overlay className="cafe-search-overlay"/>
   <Dialog.Content className="cafe-search-popup" style={style} onOpenAutoFocus={e=>{e.preventDefault();input.current?.focus({preventScroll:true});}}>
    <Dialog.Title className="cafe-search-sr">Pesquisar publicações</Dialog.Title>
    <Dialog.Description className="cafe-search-sr">Digite um assunto para ver resultados instantâneos. Pressione Escape para fechar.</Dialog.Description>
    <form action="/explorar" method="get" className="cafe-search cafe-glass-pill cafe-search-active">
     <button type="submit" aria-label="Ver todos os resultados"><CafeIcon name="explorar"/></button>
     <input ref={input} name="q" aria-label="Pesquisar publicações" placeholder="Um café e uma pesquisa..." value={value} onChange={e=>setValue(e.target.value)} maxLength={120} autoComplete="off" enterKeyHint="search"/>
     <Dialog.Close asChild><button type="button" className="cafe-search-dismiss" aria-label="Fechar pesquisa"><X size={18}/></button></Dialog.Close>
    </form>
    <section className="cafe-search-results" aria-label={term?"Resultados da pesquisa":"Últimas publicações"} aria-busy={loading}>
     <div className="cafe-search-results-label">{term?"Resultados da pesquisa":"Últimas publicações"}</div>
     {loading?<p role="status">Buscando...</p>:result.status==="error"?<p role="status">Não foi possível pesquisar. Tente novamente ou pressione Enter.</p>:!result.posts.length?<p role="status">Nenhuma publicação encontrada.</p>:<ul>{result.posts.map(post=><li key={post.id}><a href={postHref(post)}><span><small>#{topicName(post.topic)}</small><strong>{post.title}</strong></span><ArrowUpRight size={16} aria-hidden="true"/></a></li>)}</ul>}
     {term&&<a className="cafe-search-all" href={"/explorar?q="+encodeURIComponent(term)}>Ver todos os resultados <ArrowUpRight size={15} aria-hidden="true"/></a>}
    </section>
   </Dialog.Content>
  </Dialog.Portal>
 </Dialog.Root>;
}
