import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowDown, ArrowLeft, ArrowUpRight, BookOpen, Check, ChevronRight, Hash, House, Link2, Menu, Search, X, Newspaper, PanelLeftClose, PanelLeftOpen, Compass, ChevronsLeft, ChevronsRight, Info } from "lucide-react";
import { ArticleDiscovery } from "@/components/discovery";
import { filterStories, pageHref, pageSize, stories, storyHref, topicHref, topicName, topics, type Story } from "@/lib/editorial";

export function EditorialLayout({children, active, query = "", discovery = false}: {children: ReactNode; active?: string; query?: string; discovery?: boolean}) {
  const [open,setOpen] = useState(false);
  const [collapsed,setCollapsed] = useState(false);
  return <div className={"editorial ed-v3"+(discovery?" ed-discovery":"")+(collapsed?" ed-collapsed":"")}>
    <a className="ed-skip" href="#main">Ir para o conteúdo</a>
    <header className="ed-mobile"><button className="ed-icon" aria-label={open?"Fechar menu":"Abrir menu"} aria-expanded={open} aria-controls="ed-sidebar" onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button><a className="ed-brand" href="/"><img src="/lovacademy-mark.svg" alt="" />lovacademy<span>.</span></a><a className="ed-icon" href="/?q=" aria-label="Pesquisar na página inicial"><Search/></a></header>
    {open && <button className="ed-overlay" aria-label="Fechar menu" onClick={()=>setOpen(false)}/>}
    <aside id="ed-sidebar" className={"ed-sidebar "+(open?"ed-open":"")}>
      <div className="ed-brand-row"><a className="ed-brand ed-desktop-brand" href="/" aria-label="LovAcademy — início"><img src="/lovacademy-mark.svg" alt="" />lovacademy<span>.</span></a><button className="ed-collapse" onClick={()=>setCollapsed(!collapsed)} aria-label={collapsed?"Expandir menu":"Recolher menu"}>{collapsed?<ChevronsRight size={16}/>:<ChevronsLeft size={16}/>}</button></div>
      <nav aria-label="Navegação principal">
        <a className={"ed-nav "+(!active?"ed-active":"")} href="/" aria-label="Início" title="Início" aria-current={!active?"page":undefined}><span>Início</span><House size={17}/></a>
        <a className={"ed-nav "+(active==="noticias"?"ed-active":"")} href="/?view=noticias" aria-label="Novidades" title="Novidades" aria-current={active==="noticias"?"page":undefined}><span>Novidades</span><Newspaper size={17}/></a>
        <a className={"ed-nav "+(active==="sobre"?"ed-active":"")} href="/sobre" aria-label="Sobre" title="Sobre" aria-current={active==="sobre"?"page":undefined}><span>Sobre</span><Info size={17}/></a>
        <div className="ed-nav-label">Assuntos</div>
        {topics.map(t=><a key={t.slug} aria-label={t.name} title={t.name} className={"ed-nav "+(active===t.slug?"ed-active":"")} href={topicHref(t.slug)} aria-current={active===t.slug?"page":undefined}><span>{t.name}</span><Hash size={16}/></a>)}
      </nav>
      <div className="ed-sidebar-end"><a href="/sobre" className="ed-editorial-note"><span className="ed-note-symbol"><BookOpen size={15}/></span><span><strong>LovAcademy Editorial</strong><small>IA em pequenas doses</small></span><ArrowUpRight size={13}/></a><small>© LovAcademy</small></div>
    </aside>
    <main id="main" className="ed-main">
      {!discovery&&<div className="ed-top"><span className="ed-edition"><Compass size={17}/> {discovery?"Descobrir":"Biblioteca editorial"}</span><form className="ed-search" action="/" method="get" role="search"><Search size={18}/><input key={query} aria-label="Pesquisar conteúdos" name="q" defaultValue={query} placeholder="Pesquisar conteúdos" type="search" maxLength={120}/></form></div>}
      <div className="ed-content">{children}</div>
    </main>
    {!discovery&&<aside className="ed-right" aria-label="Sobre o editorial"><div className="ed-right-inner"><span className="ed-kicker">O essencial, todos os dias.</span><p>Notícias, atualizações e conhecimento sobre inteligência artificial, em pequenas doses.</p><a href="/sobre">Conheça a LovAcademy <ArrowUpRight size={14}/></a><hr/><span className="ed-kicker">Em breve</span><p>Uma seleção das novidades mais importantes, direto no seu e-mail.</p><span className="ed-muted">Newsletter em preparação.</span></div></aside>}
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
  return <div className="ed-share-wrap"><button type="button" className="ed-share" onClick={share} aria-live="polite">{state==="Link copiado"?<Check size={16}/>:<Link2 size={16}/>} {state}</button>{manual&&<input className="ed-copy" aria-label="Link para copiar" readOnly value={manual} onFocus={e=>e.target.select()}/>}</div>;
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
    {story.image&&<StoryImage story={story}/>}
    <div className="ed-story-body"><div className="ed-story-meta"><a href={topicHref(story.topics[0] ?? "lovable")}>{topicName(story.topics[0] ?? "lovable")}</a><span>·</span><span>{Math.max(1,Math.ceil((story.summary+" "+story.detail).split(/\s+/).length/200))} min de leitura</span></div>
    <h2><a href={storyHref(story.slug)}>{story.title}</a></h2>
    <p>{story.summary}</p>
    {expanded&&<p id={"detail-"+story.slug}>{story.detail}</p>}
    <button className="ed-more" type="button" aria-expanded={expanded} aria-controls={expanded?"detail-"+story.slug:undefined} onClick={()=>setExpanded(!expanded)}>{expanded?"Ver menos":"Ver mais"} <ChevronRight size={15} className={expanded?"ed-turn":""}/></button>
    <Tags story={story}/>
    <div className="ed-story-actions"><a className="ed-read" href={storyHref(story.slug)}>Abrir publicação <ArrowUpRight size={14}/></a><Share story={story}/></div></div>
  </article>;
}
export function Feed({topic,page,q}: {topic?: string; page: number; q: string}) {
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
    <div className="ed-intro"><span className="ed-kicker">O seu editorial de IA</span><h1>{q?"Resultados de pesquisa":topic?"#"+topicName(topic):"Últimas notícias"}</h1><p>{q?'Conteúdos para “'+q+'”.':topic?"As publicações sobre "+topicName(topic)+", em um só lugar.":"Tudo o que importa no universo da inteligência artificial, em poucos minutos."}</p></div>
    <nav className="ed-filters" aria-label="Filtrar por assunto"><a className={!topic?"ed-filter-active":""} href="/?view=noticias" aria-current={!topic?"page":undefined}>Tudo</a>{topics.map(t=><a key={t.slug} className={topic===t.slug?"ed-filter-active":""} href={topicHref(t.slug)} aria-current={topic===t.slug?"page":undefined}>#{t.name}</a>)}</nav>
    <div className="ed-feed-heading"><span>{topic||q?items.length+" publicações":"Mais recentes"}</span><span className="ed-demo">Prévia editorial</span></div>
    {page>1&&<a className="ed-page-link" href={pageHref(base,page-1,q)+(topic?"":(page-1>1||q?"&":"?")+"view=noticias")}><ArrowLeft size={16}/> Página anterior</a>}
    {items.slice(start,end).map(s=><StoryCard key={s.slug} story={s}/>)}
    {start>=items.length&&<div className="ed-empty"><h2>Nenhuma publicação encontrada.</h2><p>Experimente buscar outro termo ou explorar um assunto.</p><a href="/?view=noticias">Ver todos os conteúdos</a></div>}
    {end<items.length&&<div ref={sentinel} className="ed-pagination"><button className="ed-page-link" onClick={()=>setEnd(v=>v+pageSize)}><ArrowDown size={16}/> Carregar mais</button><a className="ed-page-link" href={pageHref(base,next,q)+(topic?"":"&view=noticias")}>Próxima página <ChevronRight size={16}/></a></div>}
    {items.length>0&&start<items.length&&end>=items.length&&<p className="ed-end">Você chegou ao fim desta prévia.</p>}
  </>;
}
export function Article({story}: {story: Story}) {
  return <><a className="ed-back" href="/?view=noticias"><ArrowLeft size={18}/> Voltar para as notícias</a><article className="ed-article"><div className="ed-story-meta"><a href={topicHref(story.topics[0]??"lovable")}>{topicName(story.topics[0]??"lovable")}</a><span>·</span><span>Prévia editorial</span></div><h1>{story.title}</h1><p className="ed-article-lead">{story.summary}</p><StoryImage story={story}/><p>{story.detail}</p><div className="ed-source"><span>Fonte para consulta</span><a href={story.source.url} target="_blank" rel="noopener noreferrer">{story.source.name} <ArrowUpRight size={15}/></a></div><Tags story={story}/><div className="ed-story-actions"><Share story={story}/></div></article><section className="ed-related"><h2>Continue lendo</h2>{stories.filter(s=>s.slug!==story.slug&&s.topics.some(t=>story.topics.includes(t))).slice(0,3).map(s=><a key={s.slug} href={storyHref(s.slug)}>{s.title}<ArrowUpRight size={16}/></a>)}</section><ArticleDiscovery story={story}/></>;
}
