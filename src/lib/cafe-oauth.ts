// Server-only PKCE helpers. The return URL is always local.
export function safeReturnPath(value:unknown):string{
 if(typeof value!=="string"||value.length>1200||!value.startsWith("/")||value.startsWith("//")||/[\\\u0000-\u001f\u007f]/.test(value))return "/";
 try{const u=new URL(value,"https://local.invalid");if(u.origin!=="https://local.invalid"||u.pathname.startsWith("/api/")||u.pathname.startsWith("//"))return "/";u.searchParams.delete("cafe_auth");return u.pathname+u.search;}catch{return "/";}
}
function base64url(bytes:Uint8Array){return btoa(String.fromCharCode(...bytes)).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");}
export async function newPkce(){const verifier=base64url(crypto.getRandomValues(new Uint8Array(32)));const challenge=base64url(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(verifier))));return {verifier,challenge};}

// Temporary SMTP incident: keep Google login and existing sessions; pause email OTP entry.
export const EMAIL_CODE_LOGIN_ENABLED:boolean=false;
