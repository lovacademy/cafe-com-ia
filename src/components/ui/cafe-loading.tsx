import {createContext,useCallback,useContext,useEffect,useId,useRef,useState,type ReactNode} from "react";
import {useRouter,useRouterState} from "@tanstack/react-router";
import {internalCafeHref} from "@/lib/cafe-loading-navigation";
import {CafeIcon} from "@/components/ui/cafe-assets";

export const CAFE_LOADING_DURATION=500;

/* Exact inner cavity extracted from the original dose-do-dia.svg, with the original
   brand icon layered on top. No image download or animation dependency. */
function FillingCup(){
 const clip=useId();
 return <div className="cafe-loading-cup" aria-hidden="true">
  <svg viewBox="0 0 20 16" xmlns="http://www.w3.org/2000/svg">
   <defs><clipPath id={clip}><path d="M2.95359 3.23404V9.02128C2.95359 11.1364 4.65378 12.8511 6.75107 12.8511H8.0169C10.1142 12.8511 11.8144 11.1364 11.8144 9.02128V3.23404Z"/></clipPath></defs>
   <g clipPath={"url(#"+clip+")"}><path className="cafe-loading-liquid" fill="#FFFFFF" fillOpacity={0.5} d="M-4 3.1Q0 1.5 4 3.1T12 3.1T20 3.1V20H-4Z"/></g>
  </svg>
  <CafeIcon name="dose-do-dia"/>
 </div>;
}
const LoadingActivity=createContext<((active:boolean)=>void)|null>(null);
const duration=()=>window.matchMedia("(prefers-reduced-motion: reduce)").matches?0:CAFE_LOADING_DURATION;
export function useCafeLoadingActivity(active:boolean){
 const register=useContext(LoadingActivity);
 useEffect(()=>{if(!active||!register)return;register(true);return()=>register(false);},[active,register]);
}
export function CafeLoadingProvider({children}:{children:ReactNode}){
 const router=useRouter();
 const pending=useRouterState({select:s=>s.status==="pending"||s.isLoading});
 const [initial,setInitial]=useState(true),[activities,setActivities]=useState(0),[visible,setVisible]=useState(true);
 const started=useRef<number|null>(null);
 const register=useCallback((active:boolean)=>setActivities(n=>Math.max(0,n+(active?1:-1))),[]);
 const busy=initial||pending||activities>0;
 useEffect(()=>{const timer=window.setTimeout(()=>setInitial(false),duration());return()=>window.clearTimeout(timer);},[]);
 useEffect(()=>{
  if(busy){if(started.current===null)started.current=performance.now();setVisible(true);return;}
  const remaining=Math.max(0,duration()-(performance.now()-(started.current??performance.now())));
  const timer=window.setTimeout(()=>{started.current=null;setVisible(false);},remaining);
  return()=>window.clearTimeout(timer);
 },[busy]);
 // Preserve semantic anchors and all native external, download and modified clicks.
 useEffect(()=>{
  function click(e:MouseEvent){
   if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||!(e.target instanceof Element))return;
   const link=e.target.closest<HTMLAnchorElement>("a[href]");
   if(!link||link.hasAttribute("download")||link.hasAttribute("data-native-navigation")||link.rel.split(/\s+/).includes("external")||(link.target&&link.target!=="_self"))return;
   const href=internalCafeHref(link.href,location.href);
   if(!href)return;
   e.preventDefault();router.history.push(href);
  }
  document.addEventListener("click",click);return()=>document.removeEventListener("click",click);
 },[router]);
 return <LoadingActivity.Provider value={register}>{children}{(busy||visible)&&<div className={"cafe-loading-overlay cafe-loading-global"+(initial&&!pending&&activities===0?" cafe-loading-initial":"")} role="status" aria-live="polite"><FillingCup/><span className="cafe-search-sr">Carregando…</span></div>}</LoadingActivity.Provider>;
}
/** Empty sections render a neutral skeleton behind the single viewport overlay. */
export function CafeDataLoading({label="Carregando",full=false}:{label?:string;full?:boolean}){
 useCafeLoadingActivity(true);
 return <div className={"cafe-loading-placeholder"+(full?" cafe-loading-placeholder-full":"")} role="status" aria-live="polite" aria-busy="true"><span className="cafe-search-sr">{label}…</span>{full&&<div className="cafe-loading-skeleton-sidebar" aria-hidden="true"><i/><i/><i/><i/><i/></div>}<div className="cafe-loading-skeleton-content" aria-hidden="true"><i/><i/><i/><i/><i/></div>{full&&<div className="cafe-loading-skeleton-aside" aria-hidden="true"><i/><i/><i/></div>}</div>;
}
export function CafeRouteLoading(){return <CafeDataLoading full label="Carregando página"/>;}
