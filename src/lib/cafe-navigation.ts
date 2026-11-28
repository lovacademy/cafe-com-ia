const AUTH_RETURN="cafe-auth-return";
export function isProtectedPath(path:string){return /^\/(para-depois|admin)\/?$/.test(path);}
export function safeReturn(raw:string,origin:string):string|null{
 if(!raw)return null;try{const u=new URL(raw,origin);if(u.origin!==origin||isProtectedPath(u.pathname)||u.pathname.startsWith("/api/"))return null;return u.pathname+u.search+u.hash;}catch{return null;}
}
export function rememberAuthReturn(){try{const target=isProtectedPath(location.pathname)?safeReturn(document.referrer,location.origin):location.pathname+location.search+location.hash;if(target)sessionStorage.setItem(AUTH_RETURN,target);else sessionStorage.removeItem(AUTH_RETURN);}catch{}}
export function leaveProtectedPage(){
 const previous=safeReturn(document.referrer,location.origin);
 let remembered:string|null=null;try{remembered=safeReturn(sessionStorage.getItem(AUTH_RETURN)??"",location.origin);sessionStorage.removeItem(AUTH_RETURN);}catch{}
 if(previous&&history.length>1){history.back();return;}
 location.replace(previous??remembered??"/");
}
