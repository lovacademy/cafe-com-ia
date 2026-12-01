import {useEffect,useRef,useState} from "react";

type TurnstileApi={render:(element:HTMLElement,options:Record<string,unknown>)=>string;remove:(id:string)=>void;reset:(id:string)=>void};
const siteKey=String(import.meta.env.VITE_TURNSTILE_SITE_KEY??"").trim();
function instance(){return (window as Window & {turnstile?:TurnstileApi}).turnstile;}
export function ContactTurnstile({onToken,attempt,action="contact"}:{onToken:(token:string)=>void;attempt:number;action?:"contact"|"newsletter"|"comment"}){
 const host=useRef<HTMLDivElement>(null),widget=useRef<string|null>(null),callback=useRef(onToken);
 const [error,setError]=useState(false);callback.current=onToken;
 useEffect(()=>{
  if(!siteKey)return;
  let disposed=false;
  function render(){if(disposed||!host.current||widget.current!==null)return;const api=instance();if(!api){setError(true);return;}try{widget.current=api.render(host.current,{sitekey:siteKey,action,theme:"auto",size:"flexible",appearance:action==="comment"?"interaction-only":"always",language:"pt-br",callback:(token:string)=>{if(!disposed){setError(false);callback.current(token);}},"expired-callback":()=>{if(!disposed)callback.current("");},"error-callback":()=>{if(!disposed){callback.current("");setError(true);}}});}catch{setError(true);}}
  function fail(){if(!disposed)setError(true);}
  let script=document.querySelector<HTMLScriptElement>('script[data-cafe-turnstile]');
  if(instance())render();else{if(!script){script=document.createElement("script");script.src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";script.async=true;script.dataset.cafeTurnstile="true";script.addEventListener("load",render);script.addEventListener("error",fail);document.head.appendChild(script);}else{script.addEventListener("load",render);script.addEventListener("error",fail);}}
  return()=>{disposed=true;script?.removeEventListener("load",render);script?.removeEventListener("error",fail);if(widget.current!==null){instance()?.remove(widget.current);widget.current=null;}};
 },[action]);
 useEffect(()=>{if(attempt>0&&widget.current!==null){callback.current("");instance()?.reset(widget.current);}},[attempt]);
 return <div className="cafe-contact-verification"><div ref={host}/>{!siteKey&&<p>Envio temporariamente indisponível: verificação em configuração.</p>}{error&&<p role="status">Não foi possível carregar a verificação. Recarregue a página e tente novamente.</p>}</div>;
}
