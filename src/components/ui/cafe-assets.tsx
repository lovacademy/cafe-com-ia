import type {ComponentPropsWithoutRef} from "react";
const dimensions={feed:[22,22],explorar:[22,22],"dose-do-dia":[20,16],"em-alta":[23,23],"para-depois":[18,23],"fale-conosco":[24,23],sobre:[23,23],atualizacoes:[22,21]} as const;
export type CafeIconName=keyof typeof dimensions;
export type CafeTopicIconName="claude"|"chatgpt"|"lovable"|"codex";
export const cafeAssetPath="/cafe";
export function CafeIcon({name,className}: {name:CafeIconName;className?:string}){
 const [width,height]=dimensions[name];
 const path=cafeAssetPath+"/icons/";
 return <span aria-hidden="true" className={["cafe-icon-slot",className].filter(Boolean).join(" ")}>{name==="dose-do-dia"?<img src={path+name+".svg"} width={width} height={height} alt=""/>:<><img className="cafe-asset-light" src={path+name+".svg"} width={width} height={height} alt=""/><img className="cafe-asset-dark" src={path+"white/"+name+".svg"} width={width} height={height} alt=""/></>}</span>;
}
export function CafeLogo(){return <span className="cafe-logo-assets" aria-hidden="true"><img className="cafe-asset-light" src={cafeAssetPath+"/logo.png"} width={86} height={99} alt=""/><img className="cafe-asset-dark" src={cafeAssetPath+"/logo-white.svg"} width={86} height={99} alt=""/></span>;}
export function CafeTopicIcon({name,...props}:{name:CafeTopicIconName}&Omit<ComponentPropsWithoutRef<"img">,"src"|"width"|"height"|"alt">){return <img {...props} src={cafeAssetPath+"/icons/"+name+".svg"} alt="" width={66} height={66}/>;}
