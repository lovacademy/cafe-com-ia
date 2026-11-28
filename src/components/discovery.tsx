import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowUp, ArrowUpRight, BookOpen, ChevronRight, Code2, Command, FileText, Globe, Layers, Newspaper, Search, X, Plus, Clock, List, PanelLeft } from "lucide-react";
import { discover } from "@/lib/discovery";
import { storyHref, topicHref, topicName, topics, type Story } from "@/lib/editorial";

const suggestions = [
 {icon:Newspaper,title:"O essencial do universo da IA",sub:"Novidades e atualizações",q:"Últimas novidades em inteligência artificial",tone:"rose"},
 {icon:Code2,title:"Crie com a Lovable",sub:"Explore o desenvolvimento de apps",q:"Lovable",tone:"neutral"},
 {icon:FileText,title:"Conheça melhor o Claude",sub:"Sugestão de leitura",q:"Claude",tone:"neutral"},
 {icon:Command,title:"Aprenda a usar o Codex",sub:"Sugestão de leitura",q:"Codex",tone:"neutral"},
] as const;
export function Composer({onSubmit,placeholder="O que você quer descobrir?",compact=false}:{onSubmit:(value:string)=>void;placeholder?:string;compact?:boolean}){
 const [value,setValue]=useState("");
 const input=useRef<HTMLTextAreaElement>(null);
 function submit(e:FormEvent){e.preventDefault();const q=value.trim();if(!q)return;onSubmit(q);setValue("");input.current?.focus();}
 return <form className={"dc-composer"+(compact?" dc-compact":"")} onSubmit={submit}>
 <span className="dc-search-symbol" aria-hidden="true"><Plus size={20}/></span><textarea ref={input} rows={1} value={value} onChange={e=>setValue(e.target.value)} maxLength={400} placeholder={placeholder} aria-label="Sua pergunta" onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey&&!e.nativeEvent.isComposing){e.preventDefault();e.currentTarget.form?.requestSubmit();}}}/>
 <div className="dc-composer-bottom"><button type="submit" className="dc-send" disabled={!value.trim()} aria-label="Enviar pergunta"><ArrowUp size={20}/></button></div>
 </form>;
}
function Recommendation({story}:{story:Story}){
 return <a className="dc-result" href={storyHref(story.slug)}><div className="dc-result-mark"><FileText size={22}/></div><div className="dc-result-copy"><div className="dc-result-meta">{topicName(story.topics[0]??"lovable")} <span>·</span> 1 min de leitura</div><h3>{story.title}</h3><p>{story.summary}</p><span className="dc-read">Ler artigo <ArrowUpRight size={14}/></span></div><ChevronRight className="dc-result-arrow" size={18}/></a>;
}
type Turn = {question:string;response:ReturnType<typeof discover>};
export function Discovery({initial="",initialTopic=""}:{initial?:string;initialTopic?:string}){
 const [turns,setTurns]=useState<Turn[]>(()=>initial.trim()?[{question:initial,response:discover(initial,initialTopic)}]:[]);
 const [greeting,setGreeting]=useState("Olá");
 const bottom=useRef<HTMLDivElement>(null);
 const scrolled=useRef(false);
 useEffect(()=>{if(turns.length)return;const greetings=["Hello","Hola","Bonjour","Olá"];const timers=greetings.map((g,i)=>window.setTimeout(()=>setGreeting(g),650+i*440));return()=>timers.forEach(clearTimeout);},[turns.length]);
 useEffect(()=>{if(turns.length&&scrolled.current)bottom.current?.scrollIntoView({behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"end"});},[turns.length]);
 function ask(question:string){scrolled.current=true;setTurns(prev=>[...prev,{question,response:discover(question,prev.at(-1)?.response.topic??initialTopic)}]);}
 if(!turns.length)return <section className="dc-home">
 <div className="dc-home-inner">
 <div className="dc-welcome"><span className="dc-greeting" aria-label="Olá">{greeting}<span className="dc-dot">!</span></span><h1>O que você quer descobrir hoje?</h1></div>
 <div className="dc-suggestions">
 {suggestions.map((s,i)=><button type="button" key={s.q} className={"dc-suggestion dc-suggest-"+i+" "+s.tone} onClick={()=>ask(s.q)}>
 <span className="dc-suggestion-label"><s.icon size={16}/>{s.sub}</span><ArrowUpRight className="dc-suggestion-arrow" size={16}/>
 <strong>{s.title}</strong>
 {i===0&&<span className="dc-mini-list"><span><Newspaper size={14}/> Atualizações de ferramentas</span><span><Layers size={14}/> Novos recursos</span><span><Globe size={14}/> Inteligência artificial</span></span>}
 {i===1&&<span className="dc-mini-list"><span><img src="/lovacademy-mark.svg" alt=""/> Desenvolvimento com IA</span><span><Code2 size={14}/> Projetos e integrações</span></span>}
 </button>)}</div>
 <section className="dc-explore-panel" aria-label="Assuntos para explorar"><div className="dc-explore-header"><span><List size={16}/> Explore por assunto</span><a href="/?view=noticias">Ver artigos <ArrowUpRight size={13}/></a></div><div className="dc-explore-rows">{topics.slice(0,4).map((t,i)=><a href={topicHref(t.slug)} key={t.slug}><span className={"dc-topic-dot dc-topic-"+i}/><span>{t.name}</span><span className="dc-explore-category">#{t.slug}</span><ChevronRight size={15}/></a>)}</div></section>
 </div><div className="dc-home-dock"><Composer onSubmit={ask} placeholder="Pergunte ou pesquise qualquer assunto sobre IA..."/><p className="dc-footer-note">Conteúdo editorial da LovAcademy.</p></div>
 </section>;
 return <section className="dc-conversation"><div className="dc-conversation-head"><div><span>Descobrir</span><h1>Sua pesquisa</h1></div><button className="dc-new" onClick={()=>{setTurns([]);scrolled.current=false;}}><X size={16}/> Nova pesquisa</button></div><div className="dc-turns" aria-live="polite">{turns.map((turn,i)=><div className="dc-turn" key={i}><div className="dc-question">{turn.question}</div><div className="dc-answer"><img src="/lovacademy-mark.svg" alt="" className="dc-answer-mark"/><div className="dc-answer-body"><span className="dc-answer-name">LovAcademy</span><p>{turn.response.message}</p>{turn.response.items.length>0&&<div className="dc-results"><div className="dc-results-label"><BookOpen size={15}/>{turn.response.related?"Conteúdos disponíveis":"Artigos recomendados"}</div>{turn.response.items.map(s=><Recommendation story={s} key={s.slug}/>)}</div>}{turn.response.topic&&<a className="dc-topic-link" href={topicHref(turn.response.topic)}>Explorar #{topicName(turn.response.topic)} <ArrowUpRight size={14}/></a>}</div></div></div>)}<div ref={bottom}/></div><div className="dc-chat-dock"><Composer onSubmit={ask} compact placeholder="O que mais você gostaria de descobrir?"/><span className="dc-disclaimer">Pesquisa na base editorial de demonstração · sem IA generativa nesta versão</span></div></section>;
}
export function ArticleDiscovery({story}:{story:Story}){
 return <div className="dc-article-dock"><Composer compact placeholder="Quer descobrir algo mais sobre esse assunto?" onSubmit={q=>{const p=new URLSearchParams({q,context:story.topics[0]??""});window.location.assign("/?"+p.toString());}}/><span className="dc-disclaimer">Continue explorando a LovAcademy.</span></div>;
}
