
import { useEffect, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowUpRight, Bell, BookOpen, Check, ChevronRight, CircleEllipsis, Clock, Compass, Hash, House, Link2, LogIn, Mail, MessageCircle, Search, Settings, Share2, Sparkles, UserRound, UserRoundPlus, Users, Youtube, PenLine, Phone, BadgeCheck, X } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { formatDate, minutes, posts, postPath, topicPath, topics, type Post } from "@/lib/pulse";
import "./pulse.css";

function Mark({small=false}:{small?:boolean}) {
 return <span className={small?"pulse-mark small":"pulse-mark"}><img src="/lovacademy-mark.svg" alt=""/></span>;
}
function Join({children,className=""}:{children:ReactNode;className?:string}){
 return <Dialog><DialogTrigger asChild><button className={className}>{children}</button></DialogTrigger><DialogContent className="pulse-dialog"><Mark/><DialogTitle>Faça parte do Pulse</DialogTitle><DialogDescription>Estamos selecionando os primeiros criadores que poderão publicar por aqui. O cadastro público ainda está fechado, mas você pode acessar todos os conteúdos gratuitamente.</DialogDescription><a href="/cadastro" className="pulse-primary">Saiba mais <ArrowUpRight size={16}/></a></DialogContent></Dialog>;
}
const menu=[
 {id:"feed",href:"/",label:"Início",icon:House},
 {id:"explore",href:"/explorar",label:"Explorar",icon:Search},
 {id:"notifications",href:"/notificacoes",label:"Notificações",icon:Bell},
 {id:"following",href:"/seguindo",label:"Seguindo",icon:Users},
 {id:"chat",href:"/chat",label:"Chat",icon:MessageCircle},
 {id:"calls",href:"/chamadas",label:"Chamadas",icon:Phone},
 {id:"topics",href:"/topicos",label:"Tópicos",icon:Hash},
 {id:"history",href:"/historico",label:"Histórico",icon:Clock},
 {id:"studio",href:"/studio",label:"Studio",icon:PenLine},
 {id:"profile",href:"/perfil",label:"Perfil",icon:UserRound},
 {id:"more",href:"/mais",label:"Mais",icon:CircleEllipsis},
];
function SearchBox({initial=""}:{initial?:string}){
 return <form className="pulse-search" action="/pesquisa" method="get"><Search size={17} aria-hidden="true"/><input aria-label="Buscar publicações" name="q" placeholder="Pesquisar" defaultValue={initial}/>{initial&&<a aria-label="Limpar pesquisa" href="/pesquisa"><X size={16}/></a>}</form>;
}
export function PulseLayout({children,active="feed",query=""}:{children:ReactNode;active?:string;query?:string}){
 return <div className="pulse"><div className="pulse-grid">
 <aside className="pulse-left"><div className="pulse-left-top"><a href="/" className="pulse-brand" aria-label="LovAcademy Pulse"><Mark/></a><nav aria-label="Menu principal">{menu.map(m=><a key={m.id} href={m.href} aria-current={active===m.id?"page":undefined} className={active===m.id?"active":""} title={m.label}><m.icon size={26} strokeWidth={active===m.id?2.5:1.8}/><span>{m.label}</span></a>)}</nav><Join className="pulse-primary pulse-join"><span>Participar</span><UserRoundPlus size={23}/></Join></div><a href="/perfil" className="pulse-account"><Mark small/><span><strong>LovAcademy</strong><small>@lovacademy</small></span><CircleEllipsis size={18}/></a></aside>
 <main className="pulse-main">{children}</main>
 <aside className="pulse-right"><div className="pulse-search-sticky"><SearchBox initial={query}/></div><section className="pulse-side-box pulse-welcome"><h2>Faça parte da LovAcademy</h2><p>O seu espaço para descobrir, aprender e acompanhar a inteligência artificial.</p><Join className="pulse-primary">Quero participar</Join></section>
 <section className="pulse-side-box pulse-highlights"><h2>Em destaque</h2>{posts.slice(0,3).map(p=><a key={p.slug} href={postPath(p)}><strong>{p.title}</strong><small><Mark small/> LovAcademy · {p.kind}</small></a>)}</section>
 <section className="pulse-side-box pulse-topics"><h2>Tópicos em destaque</h2>{topics.slice(0,5).map(t=><a key={t.name} href={topicPath(t.name)}><small>Inteligência artificial · Tópico</small><strong>#{t.name.replace(/\s/g,"")}</strong><small>{t.count} {t.count===1?"publicação":"publicações"}</small><CircleEllipsis size={17}/></a>)}<a className="pulse-side-more" href="/topicos">Mostrar mais</a></section>
 <footer className="pulse-footer"><a href="/sobre">Sobre</a><a href="/privacidade">Privacidade</a><a href="/termos">Termos</a><a href="/mais">Mais</a><span>© 2026 LovAcademy</span></footer></aside>
 </div><nav className="pulse-mobile-nav" aria-label="Menu móvel">{menu.filter(m=>["feed","explore","topics","profile","more"].includes(m.id)).map(m=><a key={m.id} className={active===m.id?"active":""} href={m.href} aria-label={m.label}><m.icon size={25}/></a>)}</nav></div>;
}
function PageHead({title,back=true,subtitle}:{title:string;back?:boolean;subtitle?:string|undefined}){
 return <header className="pulse-page-head">{back&&<a href="/" aria-label="Voltar"><ArrowLeft size={21}/></a>}<div><h1>{title}</h1>{subtitle&&<small>{subtitle}</small>}</div></header>;
}
function Tabs({items}:{items:{label:string;href:string;active:boolean}[]}){
 return <nav className="pulse-tabs" aria-label="Filtros de conteúdo">{items.map(t=><a key={t.label} href={t.href} className={t.active?"selected":""} aria-current={t.active?"page":undefined}><span>{t.label}</span></a>)}</nav>;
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
 useEffect(()=>{if(!full)return;try{const history=JSON.parse(localStorage.getItem("pulse-history")||"[]") as string[];localStorage.setItem("pulse-history",JSON.stringify([post.slug,...history.filter(s=>s!==post.slug)].slice(0,100)));}catch{}},[full,post.slug]);
 return <article className={"pulse-post"+(full?" full":"")}><a href="/perfil" className="pulse-post-avatar" aria-label="Perfil LovAcademy"><Mark small/></a><div className="pulse-post-content"><div className="pulse-post-meta"><div className="pulse-author"><a href="/perfil"><strong>LovAcademy <BadgeCheck size={17} className="pulse-official" aria-label="Perfil oficial"/></strong></a><span>@lovacademy</span><span>·</span><a href={postPath(post)}><time dateTime={post.date}>{formatDate(post.date)}</time></a></div><a className="pulse-post-permalink" href={postPath(post)} aria-label="Abrir publicação"><ArrowUpRight size={17}/></a></div>
 {full?<h1>{post.title}</h1>:<h2><a href={postPath(post)}>{post.title}</a></h2>}<div className="pulse-body">{visible}</div>
 {!full&&long&&<button className="pulse-readmore" aria-expanded={expanded} onClick={()=>setExpanded(x=>!x)}>{expanded?"Ver menos":"Ver mais"}</button>}
 {post.image&&<img className="pulse-post-image" src={post.image} alt={post.title} loading="lazy"/>}
 <div className="pulse-tags">{post.tags.map(t=><a key={t} href={topicPath(t)}>#{t.replace(/\s/g,"")}</a>)}</div>
 <div className="pulse-post-footer"><span>{minutes(post)} min de leitura</span><Share post={post}/></div></div></article>;
}
function TopicList(){return <section className="pulse-topic-list">{topics.map(t=><a href={topicPath(t.name)} key={t.name}><div><small>Inteligência artificial · Tópico</small><strong>#{t.name.replace(/\s/g,"")}</strong><small>{t.count} publicações</small></div><ChevronRight size={19}/></a>)}</section>;}
export function Feed({query="",topic="",kind="",explore=false,showTopics=false,searchPage=false,featured=false}:{query?:string;topic?:string;kind?:string;explore?:boolean;showTopics?:boolean;searchPage?:boolean;featured?:boolean}){
 const normalize=(s:string)=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
 const filtered=posts.filter(p=>(!topic||p.tags.includes(topic))&&(!kind||p.kind===kind)&&(!featured||p.featured)&&(!query||normalize([p.title,p.body,...p.tags].join(" ")).includes(normalize(query.replace(/^#/,"")))));
 const active=showTopics||topic?"topics":explore||query||searchPage?"explore":"feed";
 const isHome=!showTopics&&!topic&&!explore&&!query&&!searchPage;
 return <PulseLayout active={active} query={query}>{isHome?<Tabs items={[{label:"Para você",href:"/",active:!featured&&!kind},{label:"Em destaque",href:"/?destaques=1",active:featured},{label:"Tutoriais",href:"/?tipo=Tutorial",active:kind==="Tutorial"}]}/>:<><PageHead title={showTopics?"Tópicos":topic?"#"+topic.replace(/\s/g,""):query?"Pesquisa":"Explorar"}/>{(explore||searchPage||query)&&<div className="pulse-inline-search"><SearchBox initial={query}/></div>}</>}
 {isHome&&<div className="pulse-intro"><Mark small/><div><strong>O pulso da inteligência artificial.</strong><p>Notícias, dicas e tutoriais. Tudo em um só lugar.</p></div><a href="/sobre" aria-label="Sobre o Pulse"><ArrowUpRight size={19}/></a></div>}
 {showTopics?<TopicList/>:<>{explore&&!query&&<><Tabs items={[{label:"Tudo",href:"/explorar",active:!kind},{label:"Dicas",href:"/explorar?tipo=Dica",active:kind==="Dica"},{label:"Tutoriais",href:"/explorar?tipo=Tutorial",active:kind==="Tutorial"}]}/><div className="pulse-explore-topics"><h2>Tópicos em destaque</h2><TopicList/><a href="/topicos">Todos os tópicos</a></div></>}
 <div className="pulse-feed">{filtered.length?filtered.map(p=><PostCard key={p.slug} post={p}/>):<div className="pulse-empty"><h2>Nenhuma publicação encontrada</h2><p>Tente outro assunto ou explore todos os conteúdos.</p><a href="/">Voltar ao início</a></div>}</div></>}
 </PulseLayout>;
}
export function PostPage({post}:{post:Post}){
 return <PulseLayout><PageHead title="Publicação"/><PostCard post={post} full/><section className="pulse-related"><h2>Continue explorando</h2>{posts.filter(p=>p.slug!==post.slug&&p.tags.some(t=>post.tags.includes(t))).slice(0,2).map(p=><PostCard key={p.slug} post={p}/>)}</section></PulseLayout>;
}
export const sectionNames:Record<string,string>={explorar:"Explorar",pesquisa:"Pesquisa",topicos:"Tópicos",perfil:"Perfil",historico:"Histórico",notificacoes:"Notificações",seguindo:"Seguindo",chat:"Chat",chamadas:"Chamadas",studio:"Studio",mais:"Mais",configuracoes:"Configurações",login:"Entrar",cadastro:"Cadastro",sobre:"Sobre",privacidade:"Privacidade",termos:"Termos"};
export function SectionPage({section,query="",kind=""}:{section:string;query?:string;kind?:string}){
 const [history,setHistory]=useState<string[]>([]);
 useEffect(()=>{if(section==="historico"){try{setHistory(JSON.parse(localStorage.getItem("pulse-history")||"[]"));}catch{setHistory([])}}},[section]);
 if(section==="explorar"||section==="pesquisa"||section==="topicos")return <Feed explore={section==="explorar"} searchPage={section==="pesquisa"} showTopics={section==="topicos"} query={query} kind={kind}/>;
 const title=sectionNames[section]??"";
 const active:Record<string,string>={perfil:"profile",historico:"history",notificacoes:"notifications",seguindo:"following",chat:"chat",chamadas:"calls",studio:"studio",mais:"more"};
 return <PulseLayout active={active[section]??"more"}><PageHead title={section==="perfil"?"LovAcademy":title} subtitle={section==="perfil"?posts.length+" publicações":undefined}/>
 {section==="perfil"?<><div className="pulse-profile-cover"/><div className="pulse-profile"><div className="pulse-profile-top"><Mark/><Join className="pulse-outline">Participar</Join></div><h2>LovAcademy <BadgeCheck size={20}/></h2><p className="pulse-muted">@lovacademy</p><p>Inteligência artificial na prática. Aprenda, descubra e construa com a LovAcademy.</p><a href="https://www.youtube.com/@lovacademybr" target="_blank" rel="noreferrer">youtube.com/@lovacademybr</a></div><Tabs items={[{label:"Publicações",href:"/perfil",active:true}]}/>{posts.map(p=><PostCard post={p} key={p.slug}/>)}</>:
 section==="historico"?<>{history.length?<><div className="pulse-list-action"><button onClick={()=>{try{localStorage.removeItem("pulse-history")}catch{}setHistory([])}}>Limpar histórico</button></div>{history.map(s=>posts.find(p=>p.slug===s)).filter((p):p is Post=>!!p).map(p=><PostCard key={p.slug} post={p}/>)}</>:<div className="pulse-empty"><h2>Seu histórico está vazio</h2><p>As publicações que você abrir serão registradas apenas neste navegador.</p><a href="/">Explorar publicações</a></div>}</>:
 section==="mais"||section==="configuracoes"?<div className="pulse-section-links">{(section==="mais"?[{href:"/configuracoes",label:"Configurações",icon:Settings},{href:"/login",label:"Entrar",icon:LogIn},{href:"/cadastro",label:"Participar",icon:UserRoundPlus},{href:"/sobre",label:"Sobre",icon:BookOpen},{href:"/privacidade",label:"Privacidade",icon:BookOpen},{href:"/termos",label:"Termos",icon:BookOpen},{href:"https://www.youtube.com/@lovacademybr",label:"YouTube",icon:Youtube},{href:"https://extensaoo.lovable.app",label:"LovAcademy Code",icon:Sparkles}]:[{href:"/historico",label:"Gerenciar histórico local",icon:Clock},{href:"/privacidade",label:"Privacidade",icon:BookOpen},{href:"/login",label:"Acesso à conta",icon:LogIn}]).map(m=><a key={m.href} href={m.href}><m.icon size={22}/>{m.label}<ChevronRight size={18}/></a>)}</div>:
 section==="sobre"?<div className="pulse-empty"><Mark/><h2>O pulso da inteligência artificial.</h2><p>O Pulse é uma plataforma editorial da LovAcademy para compartilhar conhecimento sobre IA. A leitura é pública e, nesta primeira etapa, apenas a equipe editorial publica conteúdos.</p><a href="/">Acompanhar publicações</a></div>:
 section==="cadastro"?<div className="pulse-empty"><UserRoundPlus size={38}/><h2>Estamos selecionando os primeiros criadores.</h2><p>O cadastro público ainda não está disponível. Você pode explorar e compartilhar todos os conteúdos sem criar uma conta.</p><a href="/">Continuar explorando</a></div>:
 section==="login"||section==="studio"?<div className="pulse-empty"><LogIn size={38}/><h2>Acesso editorial</h2><p>O acesso administrativo ainda está em configuração. Nenhuma credencial é solicitada nesta prévia.</p><a href="/">Voltar ao feed</a></div>:
 section==="privacidade"||section==="termos"?<div className="pulse-empty"><h2>{title}</h2><p>Esta é uma versão de desenvolvimento. A leitura não exige conta; o histórico de leitura é armazenado localmente no navegador. Os documentos oficiais serão disponibilizados antes do lançamento.</p></div>:
 <div className="pulse-empty"><MessageCircle size={36}/><h2>{title} ainda não está disponível</h2><p>As funcionalidades sociais serão liberadas em uma etapa futura. Por enquanto, acompanhe as publicações oficiais da LovAcademy.</p><a href="/">Voltar ao feed</a></div>}
 </PulseLayout>;
}
