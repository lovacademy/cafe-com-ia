"use client";
import {useEffect,useState} from "react";
import {Moon,Sun} from "lucide-react";
import {cn} from "@/lib/utils";
interface ThemeToggleProps {className?:string}
export function ThemeToggle({className}:ThemeToggleProps){
 const [isDark,setIsDark]=useState(true);
 useEffect(()=>{setIsDark(document.documentElement.dataset.theme!=="light");},[]);
 function toggle(){const next=!isDark;setIsDark(next);document.documentElement.dataset.theme=next?"dark":"light";document.documentElement.classList.toggle("dark",next);try{localStorage.setItem("cafe-theme",next?"dark":"light");}catch{}}
 return <button type="button" role="switch" aria-checked={isDark} aria-label="Tema escuro" onClick={toggle} className={cn("cafe-theme-toggle cafe-glass-pill",className)}>
 <span className="cafe-theme-thumb" data-dark={isDark}/><Moon className="cafe-theme-moon" size={15} strokeWidth={1.5}/><Sun className="cafe-theme-sun" size={15} strokeWidth={1.5}/></button>
}
