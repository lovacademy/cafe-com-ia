"use client";
import {useEffect,useState} from "react";
import {Moon,Sun} from "lucide-react";
import {cn} from "@/lib/utils";
interface ThemeToggleProps{className?:string}
export function ThemeToggle({className}:ThemeToggleProps){
 const [dark,setDark]=useState(true);
 useEffect(()=>{const root=document.documentElement;const sync=()=>setDark(root.dataset.theme!=="light");sync();const obs=new MutationObserver(sync);obs.observe(root,{attributes:true,attributeFilter:["data-theme"]});return()=>obs.disconnect();},[]);
 function change(next:boolean){setDark(next);document.documentElement.dataset.theme=next?"dark":"light";document.documentElement.classList.toggle("dark",next);try{localStorage.setItem("cafe-theme",next?"dark":"light");}catch{}}
 return <div className={cn("cafe-theme-toggle cafe-theme-switch",className)} role="group" aria-label="Tema da plataforma" data-dark={dark}><span className="cafe-theme-slider" aria-hidden="true"/><button type="button" aria-label="Tema escuro" aria-pressed={dark} onClick={()=>change(true)}><Moon size={17} strokeWidth={1.8}/></button><button type="button" aria-label="Tema claro" aria-pressed={!dark} onClick={()=>change(false)}><Sun size={17} strokeWidth={1.8}/></button></div>;
}
