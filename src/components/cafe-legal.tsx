import {ChevronDown} from "lucide-react";
import {useEffect,useState} from "react";
import {legalPages,type LegalSection} from "@/lib/cafe-legal";
import {CookiePreferences} from "@/components/ui/cafe-cookie-notice";
import {useAuth} from "@/components/cafe";
import {api} from "@/lib/cafe";

export function NewsletterCancellation(){
 const auth=useAuth();const [message,setMessage]=useState(""),[busy,setBusy]=useState(false),[token,setToken]=useState("");
 useEffect(()=>{if(location.pathname!=="/cancelar-newsletter")return;const value=new URLSearchParams(location.hash.slice(1)).get("token")??"";if(/^[0-9a-f-]{36}$/i.test(value))setToken(value);},[]);
 async function cancel(){setBusy(true);try{await (token?api("unsubscribe-token",{token}):api("unsubscribe"));setMessage("Assinatura cancelada. Você não receberá mais a Dose do Dia.");if(token){history.replaceState(history.state,"",location.pathname+location.search);setToken("");}if(auth.session)await auth.refresh();}catch(e){setMessage(e instanceof Error?e.message:"Não foi possível cancelar.");}finally{setBusy(false);}}
 return <div className="cafe-legal-cancel"><p>Você pode cancelar sua assinatura da newsletter a qualquer momento.</p>{message.startsWith("Assinatura cancelada")?null:token||auth.session?<button type="button" className="cafe-primary" disabled={busy} onClick={()=>void cancel()}>Confirmar cancelamento</button>:<button type="button" className="cafe-primary" onClick={()=>auth.open()}>Verificar meu e-mail</button>}{message&&<p role="status">{message}</p>}</div>;
}
function PolicyExtras({slug}:{slug:string}){return <>{(slug==="cookies"||slug==="preferencias-de-privacidade")&&<CookiePreferences/>}{slug==="direitos-de-dados"&&<p><a href="https://www.gov.br/anpd/" target="_blank" rel="noopener noreferrer">Conheça a ANPD</a></p>}<p className="cafe-legal-related"><a href="/fale-conosco">Fale Conosco</a> · <a href="/cancelar-newsletter">Cancelar newsletter</a></p></>;}
function PolicyBody({slug,policy,sectionsAccordion=false}:{slug:string;policy:LegalSection;sectionsAccordion?:boolean}){return <div className="cafe-policy-body">{!sectionsAccordion&&<p>{policy.intro}</p>}{policy.sections.map(([title,body],i)=>sectionsAccordion?<details key={i} name={"policy-sections-"+slug} className="cafe-policy-accordion"><summary><span>{title}</span><ChevronDown size={19} aria-hidden="true"/></summary><div className="cafe-policy-panel"><p>{body}</p></div></details>:<section key={i}><h3>{title}</h3><p>{body}</p></section>)}<PolicyExtras slug={slug}/></div>;}
export function CafeLegal({slug}:{slug?:string}){
 const page=slug?legalPages[slug]:undefined;
 return <div className="cafe-legal-page"><h1 className="cafe-heading">{page?.title??"Central de Privacidade e Termos"}</h1><p>{page?.intro??"Conheça as regras do Café com IA, seus direitos e as opções para controlar suas informações."}</p>
 <p className="cafe-edition-date">As políticas estão em fase de validação para o lançamento.</p>
 {page&&slug?<><PolicyBody slug={slug} policy={page} sectionsAccordion/><a href="/legal">Todas as políticas e termos</a></>:<div className="cafe-policy-list">{Object.entries(legalPages).map(([id,policy])=><details key={id} name="cafe-legal-documents" className="cafe-policy-accordion"><summary><span>{policy.title}</span><ChevronDown size={19} aria-hidden="true"/></summary><div className="cafe-policy-panel"><PolicyBody slug={id} policy={policy}/><a className="cafe-policy-permalink" href={"/"+id}>Abrir documento individual</a></div></details>)}<details name="cafe-legal-documents" className="cafe-policy-accordion"><summary><span>Cancelar newsletter</span><ChevronDown size={19} aria-hidden="true"/></summary><div className="cafe-policy-panel"><NewsletterCancellation/></div></details></div>}
 </div>;
}
