import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowUp, ArrowUpRight, BookOpen, ChevronRight, Code2, Command, FileText, Globe, Layers, Newspaper, Search, X } from "lucide-react";
import { discover } from "@/lib/discovery";
import { storyHref, topicHref, topicName, topics, type Story } from "@/lib/editorial";

const suggestions = [
 {icon:Newspaper,title:"O que há de novo em IA?",sub:"Acompanhe as principais novidades",q:"Últimas novidades em inteligência artificial",tone:"rose"},
 {icon:Code2,title:"Desenvolva com Lovable",sub:"Explore ideias e dicas de criação",q:"Lovable",tone:"neutral"},
 {icon:FileText,title:"Descubra o Claude",sub:"Conheça os recursos da ferramenta",q:"Claude",tone:"warm"},
 {icon:Command,title:"Aprenda sobre o Codex",sub:"Desenvolvimento e produtividade",q:"Codex",tone:"neutral"},
] as const;
export function Composer({onSubmit,placeholder="O que você quer descobrir?",compact=false}:{onSubmit:(value:string)=>void;placeholder?:string;compact?:boolean}){
 const [value,setValue]=useState("");
 const input=useRef<HTMLTextAreaElement>(null);
 function submit(e:FormEvent){e.preventDefault();const q=value.trim();if(!q)return;onSubmit(q);setValue("");input.current?.focus();}
 return <form className={"dc-composer"+(compact?" dc-compact":"")} onSubmit={submit}>
 <textarea ref={input} rows={compact?1:2} value={value} onChange={e=>setValue(e.target.value)} maxLength={400} placeholder={placeholder} aria-label="Sua pergunta" onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey&&!e.nativeEvent.isComposing){e.preventDefault();e.currentTarget.form?.requestSubmit();}}}/>
 <div className="dc-composer-bottom"><span><Search size={16}/> Buscar na LovAcademy</span><button type="submit" className="dc-send" disabled={!value.trim()} aria-label="Enviar pergunta"><ArrowUp size={20}/></button></div>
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
 useEffect(()=>{if(turns.length&&scrolled.current)bottom.current?.scrollIntoView({behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth",block:"end"});},[turns.length]);
 function ask(question:string){scrolled.current=true;setTurns(prev=>[...prev,{question,response:discover(question,prev.at(-1)?.response.topic??initialTopic)}]);}
 if(!turns.length)return <section className="dc-home"><div className="dc-home-inner"><div className="dc-welcome"><span className="dc-greeting" aria-label="Olá">{greeting}<span className="dc-dot">.</span></span><h1>O que você quer<br className="dc-desktop-break"/> descobrir hoje?</h1><p>Entenda o que acontece no universo da inteligência artificial, uma descoberta de cada vez.</p></div><Composer onSubmit={ask} placeholder="Pergunte sobre uma IA, uma ferramenta ou uma novidade..."/><div className="dc-suggestions-head"><span>Por onde começar</span><a href="/?view=noticias">Ver todos os artigos <ArrowUpRight size={13}/></a></div><div className="dc-suggestions">{suggestions.map(s=><button type="button" key={s.q} className="dc-suggestion" onClick={()=>ask(s.q)}><span className={"dc-suggestion-icon "+s.tone}><s.icon size={20}/></span><span><strong>{s.title}</strong><small>{s.sub}</small></span><ArrowUpRight className="dc-suggestion-arrow" size={16}/></button>)}</div><div className="dc-popular"><span>Explore por assunto</span><div>{topics.slice(0,5).map(t=><a key={t.slug} href={topicHref(t.slug)}>#{t.name}</a>)}</div></div></div><p className="dc-footer-note">Conteúdo editorial. Sem cadastro, sem distrações.</p></section>;
 return <section className="dc-conversation"><div className="dc-conversation-head"><div><span>Descobrir</span><h1>Sua pesquisa</h1></div><button className="dc-new" onClick={()=>{setTurns([]);scrolled.current=false;}}><X size={16}/> Nova pesquisa</button></div><div className="dc-turns" aria-live="polite">{turns.map((turn,i)=><div className="dc-turn" key={i}><div className="dc-question">{turn.question}</div><div className="dc-answer"><img src="/lovacademy-mark.svg" alt="" className="dc-answer-mark"/><div className="dc-answer-body"><span className="dc-answer-name">LovAcademy</span><p>{turn.response.message}</p>{turn.response.items.length>0&&<div className="dc-results"><div className="dc-results-label"><BookOpen size={15}/>{turn.response.related?"Conteúdos disponíveis":"Artigos recomendados"}</div>{turn.response.items.map(s=><Recommendation story={s} key={s.slug}/>)}</div>}{turn.response.topic&&<a className="dc-topic-link" href={topicHref(turn.response.topic)}>Explorar #{topicName(turn.response.topic)} <ArrowUpRight size={14}/></a>}</div></div></div>)}<div ref={bottom}/></div><div className="dc-chat-dock"><Composer onSubmit={ask} compact placeholder="O que mais você gostaria de descobrir?"/><span className="dc-disclaimer">Pesquisa na base editorial de demonstração · sem IA generativa nesta versão</span></div></section>;
}
export function ArticleDiscovery({story}:{story:Story}){
 return <div className="dc-article-dock"><Composer compact placeholder="Quer descobrir algo mais sobre esse assunto?" onSubmit={q=>{const p=new URLSearchParams({q,context:story.topics[0]??""});window.location.assign("/?"+p.toString());}}/><span className="dc-disclaimer">Continue explorando a LovAcademy.</span></div>;
}
