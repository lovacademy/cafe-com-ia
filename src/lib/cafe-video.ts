// Store IDs rather than arbitrary HTML/iframe markup.
export function youtubeId(value:unknown):string|null{
 if(typeof value!=="string"||!value.trim())return null;
 try{const u=new URL(value.trim());if(u.protocol!=="https:"||u.username||u.password||u.port)return null;
 const host=u.hostname.toLowerCase();let id="";
 if(host==="youtu.be")id=u.pathname.slice(1);
 else if(["youtube.com","www.youtube.com","m.youtube.com","youtube-nocookie.com","www.youtube-nocookie.com"].includes(host)){if(u.pathname==="/watch")id=u.searchParams.get("v")??"";else {const m=u.pathname.match(/^\/(?:embed|shorts|live)\/([^/]+)\/?$/);id=m?.[1]??"";}}
 return /^[A-Za-z0-9_-]{11}$/.test(id)?id:null;
 }catch{return null;}
}
export function approvedVideoUrl(value:unknown,mediaOrigin:string|undefined):string|null{
 if(typeof value!=="string"||!mediaOrigin)return null;
 try{const u=new URL(value),base=new URL(mediaOrigin);return u.protocol==="https:"&&u.origin===base.origin&&!u.username&&!u.password&&!u.search&&!u.hash&&/^\/videos\/[A-Za-z0-9/_-]+\.mp4$/i.test(u.pathname)?u.href:null;}catch{return null;}
}
