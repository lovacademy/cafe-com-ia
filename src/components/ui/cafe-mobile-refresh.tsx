import {useEffect,useRef,useState,type RefObject} from "react";
import {useRouter} from "@tanstack/react-router";
import {LoaderCircle} from "lucide-react";
import {PULL_THRESHOLD,pullDistance,isRefreshGesture,resetsEditorialFeed} from "@/lib/cafe-pull";

export function useMobileRefresh(root:RefObject<HTMLDivElement|null>,drawerOpen:boolean){
 const router=useRouter();
 const [revision,setRevision]=useState(0);
 const [message,setMessage]=useState("");
 const busy=useRef(false);
 const active=useRef(true);
 useEffect(()=>{active.current=true;return()=>{active.current=false;}},[]);
 useEffect(()=>{
  const el=root.current;if(!el)return;
  const mq=window.matchMedia("(max-width: 700px)");
  const updateLogo=()=>{el.toggleAttribute("data-mobile-scrolled",mq.matches&&window.scrollY>2);};
  updateLogo();window.addEventListener("scroll",updateLogo,{passive:true});mq.addEventListener("change",updateLogo);
  return()=>{window.removeEventListener("scroll",updateLogo);mq.removeEventListener("change",updateLogo);};
 },[root]);
 useEffect(()=>{
  const el=root.current;if(!el)return;
  const mq=window.matchMedia("(max-width: 700px)");
  let gesture:{id:number;x:number;y:number;pulling:boolean;distance:number}|null=null;
  let timer:number|undefined;
  const display=(distance:number,phase:"pulling"|"refreshing"|"idle")=>{
   el.style.setProperty("--cf-pull",distance+"px");el.style.setProperty("--cf-pull-angle",(distance*3)+"deg");el.style.setProperty("--cf-pull-indicator",(distance*.32)+"px");
   if(phase==="idle")delete el.dataset.pullState;else el.dataset.pullState=phase;
   el.toggleAttribute("data-pull-ready",distance>=PULL_THRESHOLD);
  };
  const reset=()=>{gesture=null;if(!busy.current)display(0,"idle");};
  const blocked=()=>drawerOpen||Boolean(document.querySelector('[role="dialog"][data-state="open"]'));
  const start=(e:TouchEvent)=>{
   if(!mq.matches||busy.current||blocked()||window.scrollY>2||e.touches.length!==1||!(e.target instanceof Element)||!e.target.closest(".cafe-center")||e.target.closest("input,textarea,select,button,[contenteditable=true],[data-no-pull]")){reset();return;}
   const t=e.touches[0];if(!t)return;gesture={id:t.identifier,x:t.clientX,y:t.clientY,pulling:false,distance:0};
  };
  const move=(e:TouchEvent)=>{
   if(!gesture)return;
   if(e.touches.length!==1||blocked()||window.scrollY>2){reset();return;}
   const t=Array.from(e.touches).find(t=>t.identifier===gesture?.id);if(!t){reset();return;}
   const dx=t.clientX-gesture.x,dy=t.clientY-gesture.y;
   if(!gesture.pulling){
    if(dy< -8||Math.abs(dx)>14&&Math.abs(dx)>Math.abs(dy)){reset();return;}
    if(!isRefreshGesture(dx,dy))return;
    if(!e.cancelable){reset();return;}
    gesture.pulling=true;
   }
   if(e.cancelable)e.preventDefault();
   gesture.distance=pullDistance(dy);
   display(gesture.distance,"pulling");
  };
  const finish=()=>{
   const refresh=gesture?.pulling&&gesture.distance>=PULL_THRESHOLD&&!blocked()&&mq.matches;
   gesture=null;
   if(!refresh||busy.current){if(!busy.current)display(0,"idle");return;}
   busy.current=true;display(PULL_THRESHOLD,"refreshing");setMessage("Atualizando conteúdo…");
   const started=performance.now();const path=window.location.pathname;
   void (async()=>{
    try{
     await router.invalidate({sync:true});
     if(active.current&&window.location.pathname===path){
      if(resetsEditorialFeed(path))setRevision(v=>v+1);
      setMessage("Conteúdo atualizado.");
     }
    }catch{if(active.current)setMessage("Não foi possível atualizar. Puxe novamente para tentar.");}
    finally{
     const complete=()=>{busy.current=false;if(active.current)display(0,"idle");};
     const remaining=Math.max(0,350-(performance.now()-started));
     timer=window.setTimeout(complete,remaining);
    }
   })();
  };
  const cancel=()=>reset();
  const resize=()=>{if(!mq.matches)reset();};
  el.addEventListener("touchstart",start,{passive:true});
  el.addEventListener("touchmove",move,{passive:false});
  el.addEventListener("touchend",finish,{passive:true});
  el.addEventListener("touchcancel",cancel,{passive:true});
  mq.addEventListener("change",resize);
  return()=>{el.removeEventListener("touchstart",start);el.removeEventListener("touchmove",move);el.removeEventListener("touchend",finish);el.removeEventListener("touchcancel",cancel);mq.removeEventListener("change",resize);if(timer!==undefined)window.clearTimeout(timer);busy.current=false;display(0,"idle");};
 },[root,router,drawerOpen]);
 return {revision,message};
}
export function MobileRefreshIndicator({message}:{message:string}){
 return <><div className="cafe-mobile-refresh-indicator" aria-hidden="true"><LoaderCircle size={23} strokeWidth={2.3}/></div><span className="cafe-search-sr" role="status" aria-live="polite">{message}</span></>;
}
