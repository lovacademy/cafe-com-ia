
import { useState, type ReactNode } from "react";
import { ArrowDownRight, ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, Check, ChevronRight, Compass, Hash, House, Link2, Search, Share2, Sparkles, X, Youtube } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { formatDate, minutes, posts, postPath, topicPath, topics, type Post } from "@/lib/pulse";
import "./pulse.css";

function Mark({small=false}:{small?:boolean}) {
  return <span className={small?"pulse-mark small":"pulse-mark"}><img src="/lovacademy-mark.svg" alt="" /></span>;
}
function Join({children, className=""}:{children:ReactNode;className?:string}) {
  return <Dialog><DialogTrigger asChild><button className={className}>{children}</button></DialogTrigger><DialogContent className="pulse-dialog"><div className="pulse-dialog-art"><Mark/><Sparkles size={24}/></div><DialogTitle>O conhecimento cresce quando é compartilhado.</DialogTitle><DialogDescription>O Pulse está em sua primeira fase. Estamos selecionando os primeiros criadores que poderão publicar por aqui. Por enquanto, o acesso aos conteúdos é livre e o cadastro de novas contas está fechado.</DialogDescription><a className="pulse-primary" href="https://www.youtube.com/@lovacademybr" target="_blank" rel="noreferrer">Acompanhe a LovAcademy <ArrowUpRight size={17}/></a></DialogContent></Dialog>;
}
function SearchBox({initial=""}:{initial?:string}) {
  return <form className="pulse-search" action="/" method="get"><Search size={18} aria-hidden="true"/><input aria-label="Buscar publicações" name="q" placeholder="Buscar no Pulse" defaultValue={initial}/><kbd>↵</kbd></form>;
}
export function PulseLayout({children, active="feed", query=""}:{children:ReactNode;active?:string;query?:string}) {
  return <div className="pulse"><header className="pulse-header"><div className="pulse-header-inner"><a href="/" className="pulse-brand" aria-label="Pulse, por LovAcademy"><Mark/><span><strong>pulse<span>.</span></strong><small>POR LOVACADEMY</small></span></a><div className="pulse-header-search"><SearchBox initial={query}/></div><Join className="pulse-primary header-join">Quero participar <ArrowUpRight size={16}/></Join></div></header>
  <div className="pulse-grid">
    <aside className="pulse-left"><nav aria-label="Menu principal"><div className="pulse-eyebrow">DESCOBRIR</div><a className={active==="feed"?"active":""} href="/" aria-current={active==="feed"?"page":undefined}><House size={21}/> Início</a><a className={active==="explore"?"active":""} href="/?explorar=1"><Compass size={21}/> Explorar</a><a className={active==="topics"?"active":""} href="/?topicos=1"><Hash size={21}/> Tópicos</a><a href="/?tipo=Tutorial" className={active==="tutorial"?"active":""}><BookOpen size={21}/> Tutoriais</a></nav>
    <div className="pulse-divider"/><div className="pulse-eyebrow">ECOSSISTEMA</div><a className="pulse-external" href="https://www.youtube.com/@lovacademybr" target="_blank" rel="noreferrer"><Youtube size={20}/> YouTube <ArrowUpRight size={14}/></a><a className="pulse-external" href="https://extensaoo.lovable.app" target="_blank" rel="noreferrer"><Sparkles size={20}/> LovAcademy Code <ArrowUpRight size={14}/></a>
    <div className="pulse-left-bottom"><p>Aprender é o que nos move.</p><span>Uma iniciativa LovAcademy.</span></div></aside>
    <main className="pulse-main">{children}</main>
    <aside className="pulse-right"><section className="pulse-welcome"><span className="pulse-kicker"><span/> CONHECIMENTO EM MOVIMENTO</span><h2>Acompanhe o futuro<span>.</span></h2><p>Inteligência artificial, ferramentas e ideias para quem gosta de aprender na prática.</p><Join className="pulse-welcome-link">Faça parte dessa história <ArrowRight size={17}/></Join><div className="pulse-orbit" aria-hidden="true"/></section>
    <section className="pulse-topics"><div className="pulse-section-head"><h2>Explore os tópicos</h2><Hash size={19}/></div>{topics.slice(0,6).map((t,i)=><a key={t.name} href={topicPath(t.name)}><span className="pulse-topic-number">{String(i+1).padStart(2,"0")}</span><div><strong>#{t.name.replace(/\s/g,"")}</strong><small>{t.count} {t.count===1?"publicação":"publicações"}</small></div><ArrowDownRight size={15}/></a>)}<a className="pulse-all-topics" href="/?topicos=1">Todos os tópicos <ArrowRight size={16}/></a></section>
    <footer className="pulse-footer"><a href="https://www.youtube.com/@lovacademybr" target="_blank" rel="noreferrer">Sobre a LovAcademy</a><span>© 2026 LovAcademy</span></footer></aside>
  </div><nav className="pulse-mobile-nav" aria-label="Navegação móvel"><a href="/" aria-label="Início"><House size={22}/>Início</a><a href="/?explorar=1"><Compass size={22}/>Explorar</a><a href="/?topicos=1"><Hash size={22}/>Tópicos</a><Join><Sparkles size={22}/>Participar</Join></nav></div>;
}
function Share({post}:{post:Post}) {
  const [status,setStatus]=useState("");
  async function share(){
    const url=new URL(postPath(post),window.location.origin).href;
    try {
      if(navigator.share){await navigator.share({title:post.title,url});return;}
      if(navigator.clipboard){await navigator.clipboard.writeText(url);setStatus("Link copiado!");return;}
      window.prompt("Copie o link da publicação:",url);
    }catch(e){if(e instanceof DOMException&&e.name==="AbortError")return;window.prompt("Copie o link da publicação:",url);}
  }
  return <div className="pulse-share-wrap"><button onClick={share} className="pulse-share"><Share2 size={17}/> Compartilhar</button><button className="pulse-copy" aria-label="Copiar link" onClick={async()=>{const url=new URL(postPath(post),window.location.origin).href;try{await navigator.clipboard.writeText(url);setStatus("Link copiado!");}catch{window.prompt("Copie o link:",url);}}}>{status?<Check size={18}/>:<Link2 size={18}/>}</button><span role="status" className="pulse-share-status">{status}</span></div>;
}
export function PostCard({post,full=false}:{post:Post;full?:boolean}){
  const [expanded,setExpanded]=useState(false);
  const long=post.body.length>300;
  const visible=full||expanded||!long?post.body:post.body.slice(0,300).replace(/\s+\S*$/,"")+"…";
  return <article className={"pulse-post"+(full?" full":"")}>
    <div className="pulse-post-meta"><Mark small/><div className="pulse-author"><strong>LovAcademy <span className="pulse-official" title="Perfil oficial"><Check size={10} strokeWidth={3}/></span></strong><small>@lovacademy <span>·</span> <time dateTime={post.date}>{formatDate(post.date)}</time></small></div><span className="pulse-kind">{post.kind}</span></div>
    {full?<h1>{post.title}</h1>:<h2><a href={postPath(post)}>{post.title}</a></h2>}
    <div className="pulse-body">{visible}</div>
    {!full&&long&&<button className="pulse-readmore" aria-expanded={expanded} onClick={()=>setExpanded(x=>!x)}>{expanded?"Ver menos":"Ver mais"} <ChevronRight size={15}/></button>}
    {post.image&&<img className="pulse-post-image" src={post.image} alt={post.title} loading="lazy"/>}
    <div className="pulse-tags">{post.tags.map(tag=><a key={tag} href={topicPath(tag)}>#{tag.replace(/\s/g,"")}</a>)}</div>
    <div className="pulse-post-footer"><span>{minutes(post)} min de leitura</span><Share post={post}/></div>
  </article>;
}
export function Feed({query="",topic="",kind="",explore=false,showTopics=false}:{query?:string;topic?:string;kind?:string;explore?:boolean;showTopics?:boolean}){
  const normalize=(s:string)=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
  const filtered=posts.filter(p=>(!topic||p.tags.includes(topic))&&(!kind||p.kind===kind)&&(!query||normalize([p.title,p.body,...p.tags].join(" ")).includes(normalize(query.replace(/^#/,"")))));
  const active=showTopics||topic?"topics":explore||query?"explore":kind==="Tutorial"?"tutorial":"feed";
  return <PulseLayout active={active} query={query}><section className="pulse-feed-head"><div className="pulse-kicker"><span/> O PULSO DA INTELIGÊNCIA ARTIFICIAL</div><h1>{showTopics?"Tópicos":topic?"#"+topic.replace(/\s/g,""):query?"Resultados da busca":kind|| (explore?"Explore":"Seu feed de IA")}<span>.</span></h1><p>{showTopics?"Descubra conteúdos pelos assuntos que importam para você.":query?"Buscando por “"+query+"”":"Ideias, descobertas e conhecimento em movimento."}</p><div className="pulse-mobile-search"><SearchBox initial={query}/></div></section>
    {showTopics?<section className="pulse-topic-grid">{topics.map(t=><a key={t.name} href={topicPath(t.name)}><Hash size={24}/><strong>{t.name}</strong><small>{t.count} publicações</small><ArrowUpRight size={18}/></a>)}</section>:<><div className="pulse-filters"><a className={!kind&&!topic&&!query?"selected":""} href="/">Tudo</a>{["Dica","Tutorial","Editorial"].map(k=><a key={k} className={kind===k?"selected":""} href={"/?tipo="+encodeURIComponent(k)}>{k==="Dica"?"Dicas":k==="Tutorial"?"Tutoriais":"Editorial"}</a>)}{(topic||query)&&<a className="selected" href="/">Limpar filtro <X size={14}/></a>}</div><div className="pulse-feed-label"><span>PUBLICAÇÕES RECENTES</span><span>Prévia editorial</span></div><div className="pulse-feed">{filtered.length?filtered.map(p=><PostCard key={p.slug} post={p}/>):<div className="pulse-empty"><Search size={30}/><h2>Nenhuma publicação encontrada</h2><p>Tente outro assunto ou explore todos os conteúdos.</p><a href="/">Voltar ao feed</a></div>}</div></>}
  </PulseLayout>;
}
export function PostPage({post}:{post:Post}){
  return <PulseLayout><a href="/" className="pulse-back"><ArrowLeft size={19}/> Voltar ao feed</a><PostCard post={post} full/><section className="pulse-related"><h2>Continue explorando</h2>{posts.filter(p=>p.slug!==post.slug&&p.tags.some(t=>post.tags.includes(t))).slice(0,2).map(p=><PostCard key={p.slug} post={p}/>)}</section></PulseLayout>;
}
