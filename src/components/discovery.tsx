import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowUp, ArrowUpRight, BookOpen, MessageCircle, Trash2, X } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { discover } from "@/lib/discovery";
import { topicName, type Story } from "@/lib/editorial";

export function Composer({onSubmit,placeholder="O que você quer descobrir?",compact=false,context=""}:{onSubmit?:(value:string)=>void;placeholder?:string;compact?:boolean;context?:string}) {
 const [value,setValue]=useState("");
 function submit(e:FormEvent<HTMLFormElement>){const q=value.trim();if(!q){e.preventDefault();return;}if(!onSubmit)return;e.preventDefault();onSubmit(q);setValue("");}
 return <form className={"dc-composer"+(compact?" dc-compact":"")} onSubmit={submit} action="/" method="get">{context&&<input type="hidden" name="context" value={context}/>}<MessageCircle size={19} aria-hidden="true"/><textarea name="q" rows={1} value={value} onChange={e=>setValue(e.target.value)} required maxLength={400} placeholder={placeholder} aria-label="Sua pergunta" onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey&&!e.nativeEvent.isComposing){e.preventDefault();e.currentTarget.form?.requestSubmit();}}}/><Button type="submit" className="dc-send" size="icon" aria-label="Enviar pergunta"><ArrowUp size={19}/></Button></form>;
}
export type Turn = {question:string;response:ReturnType<typeof discover>};
export function useDiscovery(initial="",initialTopic="") {
 const [turns,setTurns]=useState<Turn[]>(()=>initial.trim()?[{question:initial,response:discover(initial,initialTopic)}]:[]);
 const [open,setOpen]=useState(Boolean(initial.trim()));
 function ask(question:string){setTurns(prev=>[...prev,{question,response:discover(question,prev.at(-1)?.response.topic??initialTopic)}]);setOpen(true);}
 return {turns,open,ask,reopen:()=>setOpen(true),close:()=>setOpen(false),clear:()=>{setTurns([]);setOpen(false);}};
}
function Recommendation({story}:{story:Story}) {return <Link className="dc-result" to="/noticia/$slug" params={{slug:story.slug}}><span className="dc-result-meta">{topicName(story.topics[0]??"lovable")} · Prévia</span><h3>{story.title}</h3><p>{story.summary}</p><ArrowUpRight size={18}/></Link>;}
export function Conversation({turns,onAsk,onClose,onClear}:{turns:Turn[];onAsk:(q:string)=>void;onClose:()=>void;onClear:()=>void}) {
 const panel=useRef<HTMLElement>(null);
 const turnsPane=useRef<HTMLDivElement>(null);
 useEffect(()=>{panel.current?.scrollIntoView({behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"nearest"});if(turnsPane.current)turnsPane.current.scrollTop=turnsPane.current.scrollHeight;},[turns.length]);
 return <section ref={panel} className="dc-conversation" aria-label="Conversa editorial"><div className="dc-conversation-head"><span><MessageCircle size={18}/> Sua descoberta</span><div><Button variant="ghost" size="icon" aria-label="Limpar conversa" title="Limpar conversa" onClick={onClear}><Trash2 size={17}/></Button><Button variant="ghost" size="icon" aria-label="Fechar conversa" title="Fechar conversa" onClick={onClose}><X size={19}/></Button></div></div><div ref={turnsPane} className="dc-turns" aria-live="polite">{turns.length===0&&<p>Qual assunto despertou sua curiosidade?</p>}{turns.map((turn,i)=><div className="dc-turn" key={i}><h3 className="dc-question">{turn.question}</h3><div className="dc-answer"><span className="dc-answer-name"><BookOpen size={16}/> LovAcademy Editorial</span><p>{turn.response.message}</p><div className="dc-results" aria-label={turn.response.related?"Leituras relacionadas":"Artigos recomendados"}>{turn.response.items.map(s=><Recommendation story={s} key={s.slug}/>)}</div>{turn.response.topic&&<Link className="dc-topic-link" to="/topico/$slug" params={{slug:turn.response.topic}} search={{page:1,q:""}}>Explorar #{topicName(turn.response.topic)} <ArrowUpRight size={14}/></Link>}</div></div>)}</div><Composer onSubmit={onAsk} compact placeholder="Continue sua descoberta..."/><p className="dc-disclaimer">Busca na prévia editorial · sem IA generativa</p></section>;
}
export function ArticleDiscovery({story}:{story:Story}) {
 const discovery=useDiscovery("",story.topics[0]??"");
 return <><div className="la-reading-conversation">{discovery.open&&<Conversation turns={discovery.turns} onAsk={discovery.ask} onClose={discovery.close} onClear={discovery.clear}/>}</div><div className="dc-article-dock" aria-label="Descobrir mais sobre este artigo">{!discovery.open?<Composer compact context={story.topics[0]??""} placeholder="Quer descobrir mais sobre esse assunto?" onSubmit={discovery.ask}/>:<button className="la-continue-reading" type="button" onClick={()=>document.querySelector(".la-reading-conversation")?.scrollIntoView({block:"start",behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"})}>Continuar conversa <ArrowUpRight size={16}/></button>}{!discovery.open&&discovery.turns.length>0&&<button className="la-reopen-reading" type="button" onClick={discovery.reopen}>Retomar conversa</button>}<span className="dc-disclaimer">Continue explorando a LovAcademy.</span></div></>;
}
