export type CookieChoice="essential"|"analytics";
export const COOKIE_CHOICE_EVENT="cafe-cookie-choice";
const name="cafe_cookie_choice";
export function parseCookieChoice(raw:string):CookieChoice|null{
 const value=raw.split(";").map(s=>s.trim()).find(s=>s.startsWith(name+"="))?.slice(name.length+1);
 return value==="v1-essential"?"essential":value==="v1-analytics"?"analytics":null;
}
export function readCookieChoice(){return typeof document==="undefined"?null:parseCookieChoice(document.cookie);}
export function setCookieChoice(choice:CookieChoice){
 document.cookie=name+"=v1-"+choice+"; Path=/; Max-Age=15552000; SameSite=Lax"+(location.protocol==="https:"?"; Secure":"");
 if(readCookieChoice()!==choice)throw Error("O navegador não permitiu salvar a preferência.");
 window.dispatchEvent(new Event(COOKIE_CHOICE_EVENT));
 if(choice==="essential")void fetch("/api/cafe/privacy-clear",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:"{}"}).catch(()=>{});
}
