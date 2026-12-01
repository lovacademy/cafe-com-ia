import {useEffect,useId,useState} from "react";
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
export function CafeLoadingOverlay({kind}:{kind:"initial"|"refresh"}){
 return <div className={"cafe-loading-overlay cafe-loading-"+kind} aria-hidden="true"><FillingCup/></div>;
}
export function CafeInitialLoading(){
 const [visible,setVisible]=useState(true);
 useEffect(()=>{
  const timer=window.setTimeout(()=>setVisible(false),window.matchMedia("(prefers-reduced-motion: reduce)").matches?0:CAFE_LOADING_DURATION);
  return()=>window.clearTimeout(timer);
 },[]);
 return visible?<CafeLoadingOverlay kind="initial"/>:null;
}

/** Shared branded loading state for pending routes, session and data queries. */
export function CafeDataLoading({label="Carregando",full=false}:{label?:string;full?:boolean}){
 return <div className={"cafe-data-loading"+(full?" cafe-data-loading-full":"")} role="status" aria-live="polite" aria-busy="true"><FillingCup/><span className="cafe-loading-label">{label}…</span></div>;
}
export function CafeRouteLoading(){return <CafeDataLoading full label="Carregando página"/>;}
