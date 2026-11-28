"use client";
import {useEffect,useState} from "react";
import {Moon,Sun} from "lucide-react";
import {cn} from "@/lib/utils";
interface ThemeToggleProps {className?:string}
export function ThemeToggle({className}:ThemeToggleProps){
 const [isDark,setIsDark]=useState(false);
 useEffect(()=>{try{setIsDark(document.documentElement.dataset.theme==="dark"||localStorage.getItem("cafe-theme")==="dark");}catch{}},[]);
 function toggle(){const next=!isDark;setIsDark(next);document.documentElement.dataset.theme=next?"dark":"light";document.documentElement.classList.toggle("dark",next);try{localStorage.setItem("cafe-theme",next?"dark":"light");}catch{}}
 return <button type="button" role="switch" aria-checked={isDark} aria-label="Tema escuro" onClick={toggle} className={cn("cafe-theme-toggle flex w-16 h-8 p-1 rounded-full cursor-pointer transition-all duration-300",isDark?"bg-zinc-950 border border-zinc-800":"bg-white border border-zinc-200",className)}>
 <span className="flex justify-between items-center w-full"><span className={cn("flex justify-center items-center w-6 h-6 rounded-full transition-transform duration-300",isDark?"translate-x-0 bg-zinc-800":"translate-x-8 bg-gray-200")}>{isDark?<Moon className="w-4 h-4 text-white" strokeWidth={1.5}/>:<Sun className="w-4 h-4 text-gray-700" strokeWidth={1.5}/>}</span><span className={cn("flex justify-center items-center w-6 h-6 rounded-full transition-transform duration-300",isDark?"bg-transparent":"-translate-x-8")}>{isDark?<Sun className="w-4 h-4 text-gray-500" strokeWidth={1.5}/>:<Moon className="w-4 h-4 text-black" strokeWidth={1.5}/>}</span></span></button>
}
