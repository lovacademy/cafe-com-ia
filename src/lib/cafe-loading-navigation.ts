// Restrict SPA interception to actual application pages. Never catch API, media,
 // OAuth callbacks, file downloads, third-party links or hash-only navigation.
const pages=new Set(["/","/admin","/assuntos","/atualizacoes","/cancelar-newsletter","/cookies","/direitos-de-dados","/diretrizes-de-uso","/dicas","/dose-do-dia","/em-alta","/explorar","/fale-conosco","/legal","/novidades","/para-depois","/perfil","/politica-editorial","/politica-newsletter","/preferencias-de-privacidade","/privacidade","/propriedade-intelectual","/seguranca","/sobre","/termos","/backend/admin"]);
export function internalCafeHref(href:string,current:string):string|null{
 try{
  const from=new URL(current),to=new URL(href,from);
  if(to.origin!==from.origin||!/^https?:$/.test(to.protocol)||to.username||to.password)return null;
  if(to.pathname===from.pathname&&to.search===from.search)return null;
  const path=to.pathname.replace(/\/+$/,"")||"/";
  if(!pages.has(path)&&!/^\/(?:noticia|topico)\/[a-z0-9-]+$/.test(path)&&!/^\/backend\/admin\/(?:artigos|guias|biblioteca|instagram|radar|newsletter|inscritos|perfis|usuarios|comentarios)$/.test(path))return null;
  return to.pathname+to.search+to.hash;
 }catch{return null;}
}
