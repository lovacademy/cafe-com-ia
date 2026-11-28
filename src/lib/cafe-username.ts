/** The reader username is private account metadata, not a public profile or admin role. */
const reserved=new Set(["admin","administrator","administrador","lovacademy","cafecomia","cafe_com_ia","cafecomiacc","cafecomia_cc","suporte","support","moderador","moderator","root","system"]);
export function normalizeUsername(value:unknown):string|null{
 if(typeof value!=="string")return null;
 const name=value.trim().toLowerCase();
 return /^[a-z0-9_]{3,24}$/.test(name)&&/[a-z0-9]/.test(name)&&!reserved.has(name)?name:null;
}
