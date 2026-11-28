import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { MessageCircle } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowDown, ArrowLeft, ArrowUpRight, BookOpen, Check, ChevronRight, Hash, House, Link2, Menu, Search, X, Newspaper, PanelLeftClose, PanelLeftOpen, Compass, ChevronsLeft, ChevronsRight, Info } from "lucide-react";
import { ArticleDiscovery } from "@/components/discovery";
import { filterStories, pageHref, pageSize, stories, storyHref, topicHref, topicName, topics, type Story } from "@/lib/editorial";

export function EditorialLayout({children, active, query = "", discovery = false}: {children: ReactNode; active?: string; query?: string; discovery?: boolean}) {
  return <div className="editorial">
    <a className="ed-skip" href="#main">Ir para o conteúdo</a>
    <header className="la-header">
      <Link className="ed-brand" to="/" search={{page:1,q:"",view:"descobrir",context:""}} aria-label="LovAcademy — início"><img src="/lovacademy-mark.svg" alt=""/>lovacademy<span>.</span></Link>
      <nav aria-label="Navegação principal"><Link to="/" search={{page:1,q:"",view:"descobrir",context:""}} aria-current={!active?"page":undefined}>Início</Link><Link to="/novidades" search={{page:1,q:""}} aria-current={active==="noticias"?"page":undefined}>Novidades</Link><Link to="/assuntos" aria-current={active==="assuntos"?"page":undefined}>Assuntos</Link><Link to="/sobre" aria-current={active==="sobre"?"page":undefined}>Sobre</Link></nav>
      <Button asChild variant="outline" className="la-talk"><Link to="/" search={{page:1,q:"",view:"descobrir",context:"",conversa:true}}><MessageCircle size={16}/><span>Vamos descobrir</span></Link></Button>
    </header>
    <main id="main" className={"ed-main"+(discovery?" la-home-main":"")}>
      {!discovery&&<div className="ed-top"><span className="ed-kicker">LovAcademy / {active==="artigo"?"Leitura":active==="sobre"?"Sobre":"Editorial"}</span><form className="ed-search" action="/novidades" method="get" role="search"><Search size={17}/><input key={query} aria-label="Pesquisar conteúdos" name="q" defaultValue={query} placeholder="Buscar no editorial" type="search" maxLength={400}/><Button type="submit" variant="ghost" size="icon" aria-label="Buscar conteúdos"><ArrowUpRight size={16}/></Button></form></div>}
      <div className="ed-content">{children}</div>
    </main>
    <footer className="la-footer"><div className="la-newsletter"><span className="ed-kicker">A próxima boa leitura</span><h2>Um pouco de IA.<br/>Muito mais clareza.</h2><p>Uma seleção editorial, direto no seu e-mail.</p><span className="la-coming"><span/> Newsletter · Em breve</span></div><div className="la-footer-bottom"><Link className="ed-brand" to="/" search={{page:1,q:"",view:"descobrir",context:""}}><img src="/lovacademy-mark.svg" alt=""/>lovacademy<span>.</span></Link><span>Inteligência artificial em pequenas doses.</span><Link to="/sobre">Sobre o editorial <ArrowUpRight size={14}/></Link><small>© LovAcademy · Prévia editorial</small></div></footer>
    <nav className="la-mobile-dock" aria-label="Navegação mobile"><Link to="/" search={{page:1,q:"",view:"descobrir",context:""}} aria-current={!active?"page":undefined}><House size={19}/><span>Início</span></Link><Link to="/novidades" search={{page:1,q:""}} aria-current={active==="noticias"?"page":undefined}><Newspaper size={19}/><span>Novidades</span></Link><Link to="/assuntos" aria-current={active==="assuntos"?"page":undefined}><Hash size={19}/><span>Assuntos</span></Link><Link to="/novidades" search={{page:1,q:"",buscar:true}}><Search size={19}/><span>Buscar</span></Link></nav>
  </div>;
}
function Share({story}: {story: Story}) {
  const [state,setState]=useState("Compartilhar");
  const [manual,setManual]=useState("");
  async function share() {
    const url = new URL(storyHref(story.slug),window.location.origin).href;
    try {
      if(navigator.share){await navigator.share({title:story.title,url});return;}
      await navigator.clipboard.writeText(url);setState("Link copiado");
    } catch(e) {
      if(e instanceof Error && e.name==="AbortError")return;
      try {await navigator.clipboard.writeText(url);setState("Link copiado");}
      catch {setManual(url);}
    }
  }
  return <div className="ed-share-wrap"><Button variant="ghost" type="button" className="ed-share" onClick={share} aria-live="polite">{state==="Link copiado"?<Check size={16}/>:<Link2 size={16}/>} {state}</Button>{manual&&<input className="ed-copy" aria-label="Link para copiar" readOnly value={manual} onFocus={e=>e.target.select()}/>}</div>;
}
function Tags({story}: {story: Story}) { return <div className="ed-tags">{story.topics.map(t=><a key={t} href={topicHref(t)}>#{topicName(t)}</a>)}</div>; }
function StoryImage({story}: {story: Story}) {
  const [failed,setFailed]=useState(false);
  if(!story.image||failed)return null;
  return <figure className="ed-image"><img src={story.image.url} alt={story.image.alt} width={story.image.width} height={story.image.height} loading="lazy" decoding="async" onError={()=>setFailed(true)}/><figcaption>{story.image.credit}</figcaption></figure>;
}
function StoryCard({story}: {story: Story}) {
  const [expanded,setExpanded]=useState(false);
  return <article className={"ed-story"+(story.image?" ed-story-with-image":"")}>
    {story.image?<StoryImage story={story}/>:<a className={"la-type-cover la-cover-"+(story.topics[0]??"lovable")} href={storyHref(story.slug)} aria-label={"Ler: "+story.title}><span>LovAcademy / Leitura</span><strong>{topicName(story.topics[0]??"lovable")}<span>.</span></strong><ArrowUpRight size={21}/></a>}
    <div className="ed-story-body"><div className="ed-story-meta"><a href={topicHref(story.topics[0] ?? "lovable")}>{topicName(story.topics[0] ?? "lovable")}</a><span>·</span><span>{Math.max(1,Math.ceil((story.summary+" "+story.detail).split(/\s+/).length/200))} min de leitura</span></div>
    <h2><a href={storyHref(story.slug)}>{story.title}</a></h2>
    <p>{story.summary}</p>
    {expanded&&<p id={"detail-"+story.slug}>{story.detail}</p>}
    <Button variant="ghost" className="ed-more" type="button" aria-expanded={expanded} aria-controls={expanded?"detail-"+story.slug:undefined} onClick={()=>setExpanded(!expanded)}>{expanded?"Ver menos":"Ver mais"} <ChevronRight size={15} className={expanded?"ed-turn":""}/></Button>
    <Tags story={story}/>
    <div className="ed-story-actions"><a className="ed-read" href={storyHref(story.slug)}>Abrir publicação <ArrowUpRight size={14}/></a><Share story={story}/></div></div>
  </article>;
}
export function Feed({topic,page,q,home=false}: {topic?: string; page: number; q: string; home?:boolean}) {
  const items=filterStories(topic,q);
  const start=(page-1)*pageSize;
  const [end,setEnd]=useState(start+pageSize);
  const sentinel=useRef<HTMLDivElement>(null);
  const base=topic?topicHref(topic):"/";
  const next=Math.floor(end/pageSize)+1;
  useEffect(()=>{
    const el=sentinel.current;
    if(!el||end>=items.length||typeof IntersectionObserver==="undefined")return;
    const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting))setEnd(v=>v+pageSize);},{rootMargin:"160px"});
    observer.observe(el);return()=>observer.disconnect();
  },[end,items.length]);
  return <>
    {!home&&<div className="ed-intro"><span className="ed-kicker">O seu editorial de IA</span><h1>{q?"Resultados de pesquisa":topic?"#"+topicName(topic):"Últimas notícias"}</h1><p>{q?'Conteúdos para “'+q+'”.':topic?"As publicações sobre "+topicName(topic)+", em um só lugar.":"Tudo o que importa no universo da inteligência artificial, em poucos minutos."}</p></div>}
    {!home&&<nav className="ed-filters" aria-label="Filtrar por assunto"><a className={!topic?"ed-filter-active":""} href="/?view=noticias" aria-current={!topic?"page":undefined}>Tudo</a>{topics.map(t=><a key={t.slug} className={topic===t.slug?"ed-filter-active":""} href={topicHref(t.slug)} aria-current={topic===t.slug?"page":undefined}>#{t.name}</a>)}</nav>}
    <div className="ed-feed-heading"><span>{topic||q?items.length+" publicações":"Últimas publicações"}</span><span className="ed-demo">Prévia editorial</span></div>
    {page>1&&<a className="ed-page-link" href={pageHref(base,page-1,q)+(topic?"":(page-1>1||q?"&":"?")+"view=noticias")}><ArrowLeft size={16}/> Página anterior</a>}
    <div className="ed-feed-grid">{items.slice(start,end).map(s=><StoryCard key={s.slug} story={s}/>)}</div>
    {start>=items.length&&<div className="ed-empty"><h2>Nenhuma publicação encontrada.</h2><p>Experimente buscar outro termo ou explorar um assunto.</p><a href="/?view=noticias">Ver todos os conteúdos</a></div>}
    {end<items.length&&<div ref={sentinel} className="ed-pagination"><Button variant="ghost" className="ed-page-link" onClick={()=>setEnd(v=>v+pageSize)}><ArrowDown size={16}/> Carregar mais</Button><a className="ed-page-link" href={pageHref(base,next,q)+(topic?"":"&view=noticias")}>Próxima página <ChevronRight size={16}/></a></div>}
    {items.length>0&&start<items.length&&end>=items.length&&<p className="ed-end">Você chegou ao fim desta prévia.</p>}
  </>;
}
export function Article({story}: {story: Story}) {
  return <><a className="ed-back" href="/?view=noticias"><ArrowLeft size={18}/> Voltar para as notícias</a><article className="ed-article"><div className="ed-story-meta"><a href={topicHref(story.topics[0]??"lovable")}>{topicName(story.topics[0]??"lovable")}</a><span>·</span><span>Prévia editorial</span></div><h1>{story.title}</h1><p className="ed-article-lead">{story.summary}</p><StoryImage story={story}/><p>{story.detail}</p><div className="ed-source"><span>Fonte para consulta</span><a href={story.source.url} target="_blank" rel="noopener noreferrer">{story.source.name} <ArrowUpRight size={15}/></a></div><Tags story={story}/><div className="ed-story-actions"><Share story={story}/></div></article><section className="ed-related"><h2>Continue lendo</h2>{stories.filter(s=>s.slug!==story.slug&&s.topics.some(t=>story.topics.includes(t))).slice(0,3).map(s=><a key={s.slug} href={storyHref(s.slug)}>{s.title}<ArrowUpRight size={16}/></a>)}</section><ArticleDiscovery story={story}/></>;
}
