"use client";

import {cn} from "@/lib/utils";
import {motion,useReducedMotion} from "framer-motion";

interface AnimatedTextProps {
 text?: string;
 className?: string;
 /** A quieter wave for multi-line editorial titles. */
 editorial?: boolean;
}
export function Text_03({text="Hover me",className="",editorial=false}:AnimatedTextProps){
 const reduceMotion=useReducedMotion();
 let index=0;
 // Keep spaces and natural word wrapping; normalize accented characters.
 const words=text.normalize("NFC").match(/\s+|\S+/gu)??[];
 return <motion.span className={cn("cafe-wave-text",className)} initial="initial" whileHover={reduceMotion?undefined:"hover"}>
   <span className="cafe-wave-sr">{text}</span>
   <span aria-hidden="true" className="cafe-wave-visible">{words.map((word,wordIndex)=>/^\s+$/u.test(word)?word:<span key={wordIndex} className={cn("cafe-wave-word",word.length>22&&"cafe-wave-long-word")}>{Array.from(word).map((char,charIndex)=>{
     const delay=Math.min(index++,editorial?22:40)*(editorial ? .014 : .03);
     return <motion.span key={charIndex} className="cafe-wave-char" variants={{
      initial:{y:0,scale:1,transition:{type:"spring",stiffness:330,damping:25}},
      hover:reduceMotion?{y:0,scale:1}:{y:editorial ? -2 : -4,scale:editorial ? 1.045 : 1.2,transition:{type:"spring",stiffness:300,damping:editorial?21:15,delay}}
     }}>{char}</motion.span>;
   })}</span>)}</span>
 </motion.span>;
}
