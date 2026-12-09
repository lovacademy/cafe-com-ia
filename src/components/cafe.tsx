import {EMAIL_CODE_LOGIN_ENABLED} from "@/lib/cafe-oauth";
import {GuideContent} from "@/components/ui/cafe-guide";
import {guideBody,isGuide} from "@/lib/cafe-guide";
import {CommentPreview,CommentSection,useCommentPreview,CommentLink} from "@/components/ui/cafe-comments";
import {useRouter} from "@tanstack/react-router";
import {CafeDataLoading} from "./ui/cafe-loading";
import {ContactTurnstile} from "@/components/ui/contact-turnstile";
import {reactionState} from "@/lib/cafe-reaction-batch";
import {CafeVideo} from "@/components/ui/cafe-video";
import {createContext,useContext,useEffect,useId,useRef,useState,type ReactNode,type FormEvent,type MouseEvent,Fragment} from "react";
import {Bookmark,Upload,Mail,ArrowLeft,LogOut,Menu,X,Globe,Copy,Check} from "lucide-react";
import {GlassIconButton} from "@/components/ui/glass-controls";
import {readCookieChoice,COOKIE_CHOICE_EVENT} from "@/lib/cafe-consent";
import {isProtectedPath,rememberAuthReturn,leaveProtectedPage} from "@/lib/cafe-navigation";
import {useEditorialProfiles} from "@/components/ui/cafe-editorial-profiles";
import {CafeIcon,CafeLogo,CafeTopicIcon,googleIcon,type CafeIconName,type CafeTopicIconName} from "@/components/ui/cafe-assets";
import * as Dialog from "@radix-ui/react-dialog";
import {ThemeToggle} from "@/components/ui/theme-toggle";
import {SearchBox} from "@/components/ui/cafe-search";
import {useMobileRefresh,MobileRefreshIndicator} from "@/components/ui/cafe-mobile-refresh";
import {api,feed,configured,authorName,postHref,topicHref,editionLabel,topicName,pageSize,type Post,type Session,type FeedMode,type Edition} from "@/lib/cafe";
import {editionImage,type EditionItem} from "@/lib/cafe-edition-images";
import {relativePublicationLabel} from "@/lib/cafe-publication-time";

type Auth={session:Session|null;ready:boolean;open:(email?:string,destination?:"saved"|"newsletter")=>void;refresh:()=>Promise<void>;logout:()=>Promise<void>};
const AuthContext=createContext<Auth|null>(null);
export function useAuth(){const a=useContext(AuthContext);if(!a)throw Error("Auth provider missing");return a;}
export function CafeProvider({children}:{children:ReactNode}){
 const [session,setSession]=useState<Session|null>(null),[ready,setReady]=useState(false),[open,setOpen]=useState(false);
 const [email,setEmail]=useState(""),[code,setCode]=useState(""),[username,setUsername]=useState(""),[step,setStep]=useState<"email"|"code"|"username">("email"),[busy,setBusy]=useState(false),[error,setError]=useState("");
 const [termsAccepted,setTermsAccepted]=useState(false),[newsletterAccepted,setNewsletterAccepted]=useState(false);
 const [otpSentAt,setOtpSentAt]=useState(0),[clock,setClock]=useState(0);
 const otpRequests=useRef(new Map<string,number>());
 const resendLeft=Math.max(0,Math.ceil((otpSentAt+60000-clock)/1000));
 const expiryLeft=Math.max(0,Math.ceil((otpSentAt+600000-clock)/1000));
 const formatClock=(seconds:number)=>Math.floor(seconds/60).toString().padStart(2,"0")+":"+String(seconds%60).padStart(2,"0");
 useEffect(()=>{if(!open||step!=="code")return;setClock(Date.now());const timer=window.setInterval(()=>setClock(Date.now()),1000);return()=>window.clearInterval(timer);},[open,step,otpSentAt]);
 const destination=useRef<"saved"|"newsletter"|undefined>(undefined);
 const newsletterEmail=useRef<string>("");
 const focusReturn=useRef<HTMLElement|null>(null);
 const authTitle=useRef<HTMLHeadingElement>(null);
 async function refresh(){if(!configured){setReady(true);return;}try{setSession(await api<Session|null>("session"));}catch{/* Temporary network or refresh failures must not clear a known session. */}finally{setReady(true);}}
 useEffect(()=>{
  if(!configured){setReady(true);return;}
  const current=new URL(location.href);const outcome=current.searchParams.get("cafe_auth");
  if(outcome){current.searchParams.delete("cafe_auth");history.replaceState(history.state,"",current.pathname+current.search+current.hash);}
  let alive=true;
  void api<Session|null>("session").then(s=>{
   if(!alive)return;setSession(s);
   if(outcome==="google"&&s&&!s.username){setEmail(s.email);setStep("username");setOpen(true);}
   else if(outcome==="error"){setError("Não foi possível entrar com o Google. Tente novamente.");setStep("email");setOpen(true);}
   else if(outcome==="google"&&!s){setError("Não foi possível confirmar sua sessão. Tente novamente.");setStep("email");setOpen(true);}
  }).catch(()=>{if(alive){setSession(null);if(outcome){setError("Não foi possível confirmar sua sessão. Tente novamente.");setOpen(true);}}}).finally(()=>{if(alive)setReady(true);});
  return()=>{alive=false;};
 },[]);
 async function googleLogin(){
  if(busy)return;setError("");
  if(!configured){setError("O login com Google estará disponível após a configuração do serviço.");return;}
  setBusy(true);
  try{rememberAuthReturn();const next=destination.current==="saved"?"/para-depois":location.pathname+location.search;const result=await api<{url:string}>("google-start",{next});location.assign(result.url);}
  catch(e){setError(e instanceof Error?e.message:"Não foi possível iniciar o acesso com Google.");setBusy(false);}
 }
 function begin(prefill?:string,next?:"saved"|"newsletter"){
  if(open)return;
  focusReturn.current=document.activeElement instanceof HTMLElement?document.activeElement:null;
  setTermsAccepted(next==="newsletter");setNewsletterAccepted(next==="newsletter");destination.current=next;newsletterEmail.current=next==="newsletter"?(prefill??"").trim().toLowerCase():"";setError("");setCode("");setUsername("");
  setEmail(prefill??session?.email??"");
  const needsUsername=!!(session&&!session.username&&(!prefill||prefill.toLowerCase()===session.email.toLowerCase()));if(needsUsername){setTermsAccepted(false);setNewsletterAccepted(false);}setStep(needsUsername?"username":"email");
  setOpen(true);
 }
 async function complete(s:Session){if(destination.current==="newsletter"&&newsletterEmail.current===s.email.toLowerCase()&&!s.newsletter_active&&newsletterAccepted&&termsAccepted){await api("subscribe",{terms_accepted:true,newsletter_consent:true});s={...s,newsletter_active:true};}setSession(s);setOpen(false);setStep("email");setCode("");setUsername("");const next=destination.current;destination.current=undefined;if(next==="saved"&&location.pathname!=="/para-depois")location.assign("/para-depois");}
 async function requestCode(){
  const address=email.trim().toLowerCase();const last=otpRequests.current.get(address)??0;const t=Date.now();
  if(t-last<60000){setOtpSentAt(last);setClock(t);setStep("code");return;}
  await api("otp",{email:address});const sent=Date.now();otpRequests.current.set(address,sent);setOtpSentAt(sent);setClock(sent);setCode("");setStep("code");
 }
 async function resendCode(){if(busy||Date.now()<otpSentAt+60000)return;setError("");setBusy(true);try{await requestCode();}catch(e){setError(e instanceof Error?e.message:"Não foi possível reenviar o código.");}finally{setBusy(false);}}
 async function submit(e:FormEvent){e.preventDefault();if(!configured||busy)return;setError("");setBusy(true);
  try{
   if(step==="email"){await requestCode();}
   else if(step==="code"){if(Date.now()>=otpSentAt+600000){setError("Seu código expirou. Solicite um novo código.");return;}const s=await api<Session>("verify",{email,code});if(s.username)await complete(s);else{setTermsAccepted(false);setNewsletterAccepted(false);setSession(s);setStep("username");}}
   else{if(!termsAccepted||!newsletterAccepted){setError("Aceite os Termos de Uso e autorize a newsletter para concluir o cadastro.");return;}const s=await api<Session>("complete-profile",{username,terms_accepted:termsAccepted,newsletter_consent:newsletterAccepted});await complete(s);}
  }catch(e){setError(e instanceof Error?e.message:"Erro ao entrar.");}finally{setBusy(false);}
 }
 async function logout(){await api("logout");setSession(null);destination.current=undefined;setStep("email");}
 function changeOpen(next:boolean){if(busy&&!next)return;setOpen(next);if(!next){destination.current=undefined;setError("");if(isProtectedPath(location.pathname)&&!session?.username)leaveProtectedPage();}}
 return <AuthContext.Provider value={{session,ready,open:begin,refresh,logout}}>{children}<Dialog.Root open={open} onOpenChange={changeOpen}><Dialog.Portal><Dialog.Overlay className="cafe-overlay cafe-auth-overlay"/><Dialog.Content className="cafe-dialog cafe-auth-dialog" onOpenAutoFocus={e=>{e.preventDefault();authTitle.current?.focus({preventScroll:true});}} onCloseAutoFocus={e=>{e.preventDefault();if(focusReturn.current?.isConnected)focusReturn.current.focus({preventScroll:true});}}><Dialog.Close asChild><button type="button" className="cafe-close" aria-label="Fechar" disabled={busy}><X size={22}/></button></Dialog.Close><span className="cafe-auth-symbol" aria-hidden="true"><CafeIcon name="dose-do-dia"/></span><Dialog.Title ref={authTitle} tabIndex={-1}>{step==="username"?"Escolha seu usuário":step==="code"?"Confirme seu e-mail":"Sua dose diária de IA."}</Dialog.Title><Dialog.Description>{step==="username"?"E-mail confirmado! Escolha um nome de usuário para concluir seu cadastro.":step==="code"?"Enviamos um código de verificação ao seu e-mail. Digite o código para continuar.":"Entre ou crie sua conta gratuita com seu e-mail ou Google. Sem senha. Seu @ e sua foto aparecem nos comentários."}</Dialog.Description>{(EMAIL_CODE_LOGIN_ENABLED||step==="username")&&<form onSubmit={submit} className="cafe-form cafe-auth-form"><label>E-mail<input type="email" required maxLength={254} value={email} onChange={e=>setEmail(e.target.value)} readOnly={step!=="email"} autoComplete="email" disabled={busy}/></label>{step==="code"&&<label>Código de verificação<input required inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6,10}" maxLength={10} value={code} onChange={e=>setCode(e.target.value.replace(/[^0-9]/g,""))} disabled={busy}/></label>}{step==="username"&&<label>Usuário<span className="cafe-username-field"><span aria-hidden="true">@</span><input required autoComplete="username" autoCapitalize="none" spellCheck={false} minLength={3} maxLength={24} pattern="[a-z0-9_]{3,24}" value={username} onChange={e=>setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g,""))} placeholder="seuusuario" disabled={busy}/></span><small>3 a 24 caracteres: letras, números e _.</small></label>}{step==="username"&&<div className="cafe-consent-group"><label className="cafe-consent-check"><input type="checkbox" required checked={termsAccepted} onChange={e=>setTermsAccepted(e.target.checked)} disabled={busy}/><span>Li e aceito os <a href="/termos" target="_blank" rel="noopener noreferrer">Termos de Uso</a> e a <a href="/privacidade" target="_blank" rel="noopener noreferrer">Política de Privacidade</a>.</span></label><label className="cafe-consent-check"><input type="checkbox" required checked={newsletterAccepted} onChange={e=>setNewsletterAccepted(e.target.checked)} disabled={busy}/><span>Quero receber a Dose do Dia por e-mail. Posso cancelar a qualquer momento. <a href="/politica-newsletter" target="_blank" rel="noopener noreferrer">Saiba mais</a>.</span></label></div>}<button className="cafe-primary" disabled={busy||!configured||(step==="code"&&expiryLeft===0)||(step==="username"&&(!termsAccepted||!newsletterAccepted))}>{busy?"Aguarde...":step==="username"?"Concluir cadastro":step==="code"?"Confirmar código":"Receber código"}</button>{step==="code"&&<div className="cafe-otp-actions"><p className="cafe-otp-time">{expiryLeft>0?"O código expira em "+formatClock(expiryLeft):"Seu código expirou. Solicite outro."}</p><button className="cafe-auth-secondary" type="button" disabled={busy||resendLeft>0} onClick={()=>void resendCode()}>{resendLeft>0?"Reenviar código em "+formatClock(resendLeft):"Reenviar código"}</button><button className="cafe-auth-secondary" type="button" disabled={busy} onClick={()=>{setStep("email");setCode("");setError("");}}>Alterar e-mail</button></div>}</form>}{step==="email"&&<>{EMAIL_CODE_LOGIN_ENABLED&&<div className="cafe-auth-divider"><span>ou</span></div>}<button type="button" className="cafe-primary cafe-google-button" disabled={busy} onClick={()=>void googleLogin()}><img src={googleIcon} width={19} height={19} alt=""/> Continuar com Google</button></>}{!configured&&<p className="cafe-auth-notice" role="status">O acesso estará disponível após a configuração do serviço de autenticação.</p>}{error&&<p className="cafe-auth-error" role="alert">{error}</p>}<div className="cafe-auth-legal"><a href="/privacidade" target="_blank" rel="noopener">Política de Privacidade</a><span aria-hidden="true"> · </span><a href="/termos" target="_blank" rel="noopener">Termos de Uso</a></div></Dialog.Content></Dialog.Portal></Dialog.Root></AuthContext.Provider>;
}
const menu:{label:string;href:string;icon:CafeIconName}[]=[{label:"Feed",href:"/",icon:"feed"},{label:"Dose do dia",href:"/dose-do-dia",icon:"dose-do-dia"},{label:"Em alta",href:"/em-alta",icon:"em-alta"},{label:"Dicas",href:"/dicas",icon:"dicas"},{label:"Atualizações",href:"/atualizacoes",icon:"atualizacoes"},{label:"Para depois",href:"/para-depois",icon:"para-depois"},{label:"Fale Conosco",href:"/fale-conosco",icon:"fale-conosco"},{label:"Sobre Nós",href:"/sobre",icon:"sobre"}];
function Brand(){return <a href="/" className="cafe-wordmark" aria-label="Café com IA — Feed"><CafeLogo/></a>;}
function Avatar({post,small=false,priority=true}:{post:Post;small?:boolean;priority?:boolean}){const {avatars}=useEditorialProfiles();const size=small?22:36;return <span className={"cafe-avatar cafe-editorial-avatar"+(small?" small":"")} aria-hidden="true"><img src={avatars[post.author]} alt="" width={size} height={size} loading={priority?"eager":"lazy"} decoding="async"/></span>;}
function Author({post,small=false,priority=true}:{post:Post;small?:boolean;priority?:boolean}){return <div className={"cafe-author"+(small?" small":"")}><Avatar post={post} small={small} priority={priority}/><span className="cafe-author-name">{authorName(post)}</span></div>;}
function Sidebar({latest}:{latest:Post[]}){return <aside className="cafe-right"><div className="cafe-right-sticky"><nav aria-label="Ferramentas" className="cafe-topics">{(["claude","chatgpt","lovable","codex"] as CafeTopicIconName[]).map(s=><a href={topicHref(s)} key={s}><span className="cafe-topic-icon cafe-topic-original"><CafeTopicIcon name={s}/></span><span>{topicName(s)}</span></a>)}<a href={topicHref("gemini")}><span className="cafe-topic-icon"><Globe size={30} strokeWidth={1.8}/></span><span>Gemini</span></a><a href={topicHref("grok")}><span className="cafe-topic-icon" aria-hidden="true">G</span><span>Grok</span></a></nav><section className="cafe-updates"><h2><CafeIcon name="atualizacoes"/> Últimas Atualizações</h2>{latest.length?latest.slice(0,3).map(p=><article key={p.id}><a className="cafe-latest-hover" href={postHref(p)}><Author post={p} small/><h3>{p.title}</h3></a></article>):<p>Nenhuma publicação disponível.</p>}</section></div></aside>;}
export function CafeLayout({children,active="/",latest:items=[]}:{children:ReactNode;active?:string;latest?:Post[]}){
 const auth=useAuth();const [mobile,setMobile]=useState(false),[error,setError]=useState("");
 const menuButton=useRef<HTMLButtonElement>(null);const closingForAuth=useRef(false);
 const desktopMenuFrame=useRef<HTMLDivElement>(null);
 const desktopMenuContent=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  const frame=desktopMenuFrame.current,content=desktopMenuContent.current;
  if(!frame||!content)return;
  const fit=()=>{
   const available=frame.clientHeight;
   if(available<=0){content.style.removeProperty("--cf-menu-fit");return;}
   const needed=Math.max(content.offsetHeight,content.scrollHeight);
   const scale=needed>available?Math.max(0,(available-1)/needed):1;
   content.style.setProperty("--cf-menu-fit",String(scale));
  };
  fit();
  if(typeof ResizeObserver==="undefined"){window.addEventListener("resize",fit);return()=>window.removeEventListener("resize",fit);}
  const observer=new ResizeObserver(fit);
  observer.observe(frame);observer.observe(content);
  window.addEventListener("resize",fit);
  return()=>{observer.disconnect();window.removeEventListener("resize",fit);};
 },[]);
 const appRoot=useRef<HTMLDivElement>(null);const {revision,message}=useMobileRefresh(appRoot,mobile);
 useEffect(()=>{const mq=window.matchMedia("(max-width: 700px)");const update=()=>{if(!mq.matches)setMobile(false);};mq.addEventListener("change",update);return()=>mq.removeEventListener("change",update);},[]);
 function onMenuClick(e:React.MouseEvent<HTMLAnchorElement>,href:string){if(href==="/para-depois"&&!auth.session?.username&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey&&e.button===0){e.preventDefault();closingForAuth.current=mobile;setMobile(false);auth.open(undefined,"saved");}else setMobile(false);}
 function accountControls(){const logout=auth.ready&&auth.session?.username?<button type="button" className="cafe-account-logout" onClick={()=>void auth.logout().catch(e=>setError(e.message))}><LogOut size={15}/> Sair</button>:null;return <><div className="cafe-session">{auth.ready&&auth.session?.username?<><a className="cafe-account-identity" href="/perfil" title="Meu perfil"><span className="cafe-account-avatar">{auth.session.avatar_url?<img src={auth.session.avatar_url} alt=""/>:auth.session.username[0].toUpperCase()}</span><span className="cafe-account-info"><strong>@{auth.session.username}</strong><small>{auth.session.email}</small></span></a><div className="cafe-account-links"><a className="cafe-account-link" href="/perfil">Meu perfil</a>{auth.session.newsletter_active&&<><span aria-hidden="true">|</span><a className="cafe-account-link" href="/cancelar-newsletter">Gerenciar Newsletter</a></>}</div><div className="cafe-account-actions"><ThemeToggle/>{logout}</div>{auth.ready&&auth.session.admin===true&&<a href="/backend/admin">Administração</a>}</>:<><ThemeToggle/><button onClick={()=>{closingForAuth.current=mobile;setMobile(false);auth.open();}}>{auth.session?"Concluir cadastro":"Entrar"}</button></>}{error&&<small role="alert">{error}</small>}</div><footer className="cafe-legal-footer"><a href="/legal">Privacidade e termos</a> · <a href="/cookies">Cookies</a></footer></>;}
 function menuLinks(){return <nav aria-label="Menu principal"><div className="cafe-menu-stack">{menu.map(m=><a key={m.href} href={m.href} onClick={e=>onMenuClick(e,m.href)} aria-current={active===m.href?"page":undefined} className={"cafe-menu-link"+(m.href==="/dose-do-dia"?" cafe-dose-link":"")}><CafeIcon name={m.icon}/><span>{m.label}</span></a>)}</div></nav>;}
 return <div ref={appRoot} className={"cafe-app"+(mobile?" cafe-mobile-drawer-open":"")}>
 <Dialog.Root open={mobile} onOpenChange={setMobile}>
  <header className="cafe-mobile-top">
   <Dialog.Trigger asChild><button ref={menuButton} type="button" className="cafe-mobile-circle" aria-label="Abrir menu"><Menu size={24}/></button></Dialog.Trigger>
   <Brand/>
   <SearchBox compact/>
  </header>
  <Dialog.Portal><Dialog.Overlay className="cafe-mobile-drawer-overlay"/><Dialog.Content className="cafe-mobile-drawer" onCloseAutoFocus={e=>{e.preventDefault();if(!closingForAuth.current)menuButton.current?.focus({preventScroll:true});closingForAuth.current=false;}}>
   <div className="cafe-mobile-drawer-heading"><Dialog.Title>Menu</Dialog.Title><Dialog.Close asChild><button type="button" className="cafe-mobile-circle" aria-label="Fechar menu"><X size={22}/></button></Dialog.Close></div>
   <Dialog.Description className="cafe-search-sr">Navegação e configurações do Café com IA.</Dialog.Description>
   <div className="cafe-mobile-drawer-group">{menuLinks()}</div>
   <div className="cafe-mobile-drawer-account">{accountControls()}</div>
  </Dialog.Content></Dialog.Portal>
 </Dialog.Root>
 <MobileRefreshIndicator message={message}/>
 <div className="cafe-shell"><aside id="cafe-side-menu" className="cafe-left"><div ref={desktopMenuFrame} className="cafe-left-fit"><div ref={desktopMenuContent} className="cafe-left-sticky"><Brand/>{menuLinks()}{accountControls()}</div></div></aside><main id="main" className="cafe-center"><Fragment key={revision}>{children}</Fragment></main><Sidebar latest={items}/></div>
 </div>;
}
export { SearchBox } from "@/components/ui/cafe-search";
export function Newsletter(){
 const auth=useAuth();const [email,setEmail]=useState(""),[status,setStatus]=useState(""),[busy,setBusy]=useState(false),[accepted,setAccepted]=useState(false),[newsletterConsent,setNewsletterConsent]=useState(false);
 useEffect(()=>{if(auth.session?.email)setEmail(auth.session.email);},[auth.session?.email]);
 async function submit(e:FormEvent){e.preventDefault();if(busy||!accepted||!newsletterConsent)return;setStatus("");
  if(!configured){setStatus("A newsletter ainda não está disponível nesta prévia.");return;}
  if(!auth.session||!auth.session.username||auth.session.email.toLowerCase()!==email.trim().toLowerCase()){auth.open(email.trim(),"newsletter");setStatus("Entre com o Google usando seu e-mail para concluir a inscrição.");return;}
  setBusy(true);try{await api("subscribe",{terms_accepted:true,newsletter_consent:true});await auth.refresh();setStatus("Você está dentro! Sua Dose Diária de IA está confirmada.");}catch(e){setStatus(e instanceof Error?e.message:"Não foi possível inscrever.");}finally{setBusy(false);}
 }
 if(!auth.ready||auth.session?.newsletter_active)return null;
 return <section className="cafe-newsletter"><p><strong>Assine a Newsletter:</strong>{" "}<span className="cafe-newsletter-copy">Seu café da manhã com uma dose de IA</span></p>{auth.session?.newsletter_active?<p className="cafe-newsletter-status">Sua Dose Diária de IA está confirmada! <a href="/cancelar-newsletter">Cancelar assinatura</a></p>:<><form onSubmit={submit} id="cafe-newsletter-signup"><input type="email" aria-label="E-mail para newsletter" placeholder="Insira o seu melhor e-mail" required maxLength={254} autoComplete="email" value={email} onChange={e=>{setEmail(e.target.value);setStatus("");}}/><button disabled={busy||!auth.ready||!configured||!accepted||!newsletterConsent}><Mail size={14}/><span className="cafe-newsletter-desktop-label">{busy?"Inscrevendo...":"Assinar Newsletter"}</span><span className="cafe-newsletter-mobile-label">Assine</span></button></form><label className="cafe-newsletter-consent cafe-consent-check"><input type="checkbox" form="cafe-newsletter-signup" required checked={accepted} onChange={e=>setAccepted(e.target.checked)} disabled={busy}/><span>Li e aceito os <a href="/termos" target="_blank" rel="noopener noreferrer">Termos de Uso</a> e a <a href="/privacidade" target="_blank" rel="noopener noreferrer">Política de Privacidade</a>.</span></label><label className="cafe-newsletter-consent cafe-consent-check"><input type="checkbox" form="cafe-newsletter-signup" required checked={newsletterConsent} onChange={e=>setNewsletterConsent(e.target.checked)} disabled={busy}/><span>Autorizo o recebimento da Dose do Dia por e-mail. Posso cancelar a qualquer momento.</span></label></>}{status&&!auth.session?.newsletter_active&&<span role="status" className="cafe-newsletter-status">{status}</span>}</section>;
}
function ShareButton({post}:{post:Post}){
 const [open,setOpen]=useState(false),[url,setUrl]=useState(""),[state,setState]=useState<"idle"|"pending"|"copied"|"failed">("idle");
 async function copy(value:string){setState("pending");try{if(!navigator.clipboard)throw Error("Clipboard unavailable");await navigator.clipboard.writeText(value);setState("copied");}catch{setState("failed");}}
 async function start(){
  const value=new URL(postHref(post),"https://cafecomia.cc").href;setUrl(value);setState("idle");
  const mobile=window.matchMedia("(max-width: 900px), (pointer: coarse)").matches;
  const data={title:post.title,url:value};
  if(mobile&&typeof navigator.share==="function"&&(!navigator.canShare||navigator.canShare(data))){
   try{await navigator.share(data);return;}catch(e){if(e instanceof Error&&e.name==="AbortError")return;}
  }
  setOpen(true);if(!mobile)void copy(value);
 }
 return <Dialog.Root open={open} onOpenChange={setOpen}><GlassIconButton tooltip="Compartilhar" className="cafe-action-button" aria-haspopup="dialog" onClick={()=>void start()}><Upload size={19}/></GlassIconButton><Dialog.Portal><Dialog.Overlay className="cafe-overlay"/><Dialog.Content className="cafe-dialog cafe-share-dialog"><Dialog.Close asChild><button className="cafe-close" aria-label="Fechar"><X size={22}/></button></Dialog.Close><span className="cafe-share-symbol" aria-hidden="true">{state==="copied"?<Check size={26}/>:<Upload size={26}/>}</span><Dialog.Title>{state==="copied"?"Link copiado!":"Compartilhar publicação"}</Dialog.Title><Dialog.Description aria-live="polite">{state==="copied"?"O link da publicação já está na sua área de transferência. Compartilhe essa dose de IA com quem quiser.":state==="failed"?"Não foi possível copiar automaticamente. Tente novamente ou selecione o endereço abaixo.":state==="pending"?"Copiando o link da publicação...":"Copie o link para compartilhar esta publicação."}</Dialog.Description><input className="cafe-share-url" aria-label="Link da publicação" readOnly value={url} onFocus={e=>e.currentTarget.select()}/><button type="button" className="cafe-primary cafe-share-copy" disabled={state==="pending"||!url} onClick={()=>void copy(url)}><Copy size={17}/> Copiar link da publicação</button></Dialog.Content></Dialog.Portal></Dialog.Root>;
}
function Actions({post,onSavedChange,commentCount=0}:{post:Post;onSavedChange?:(saved:boolean)=>void;commentCount?:number}){const auth=useAuth();const [liked,setLiked]=useState(false),[saved,setSaved]=useState(false),[message,setMessage]=useState(""),[busy,setBusy]=useState(false);const [likes,setLikes]=useState(post.likes);const pendingReaction=useRef(false);const reactionVersion=useRef(0);const gradientId=useId().replace(/[^a-zA-Z0-9_-]/g,"");
 useEffect(()=>{let alive=true;setLiked(false);setSaved(false);const version=++reactionVersion.current;if(auth.session?.username&&!post.demo)void reactionState(auth.session.email,post.id).then(v=>{if(alive&&reactionVersion.current===version){setLiked(v.liked);setSaved(v.saved);}}).catch(()=>{});return()=>{alive=false;};},[auth.session?.email,auth.session?.username,post.id,post.demo]);
 async function toggle(kind:"like"|"save"){setMessage("");if(!auth.session?.username){auth.open();return;}if(post.demo){setMessage("Publicação demonstrativa.");return;}if(pendingReaction.current)return;pendingReaction.current=true;++reactionVersion.current;setBusy(true);const previous=kind==="like"?liked:saved,next=!previous,oldLikes=likes;if(kind==="like"){setLiked(next);setLikes(v=>Math.max(0,v+(next?1:-1)));}else setSaved(next);try{await api("react",{id:post.id,kind,enabled:next});if(kind==="save")onSavedChange?.(next);}catch(e){if(kind==="like"){setLiked(previous);setLikes(oldLikes);}else setSaved(previous);setMessage(e instanceof Error?e.message:"Falha ao atualizar.");}finally{pendingReaction.current=false;setBusy(false);}}

 return <div className="cafe-actions"><div className="cafe-action-group"><GlassIconButton tooltip={liked?"Remover curtida":"Curtir"} className="cafe-action-button" aria-pressed={liked} disabled={busy} onClick={()=>void toggle("like")}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><defs><linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#F79EF3"/><stop offset="55%" stopColor="#FD2683"/><stop offset="100%" stopColor="#F79EF3"/></linearGradient></defs><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78Z" fill={liked?"url(#"+gradientId+")":"none"} stroke={liked?"url(#"+gradientId+")":"currentColor"}/></svg>{likes>0&&<span>{likes}</span>}</GlassIconButton>{!post.demo&&<CommentLink post={post} count={commentCount}/>}</div><div className="cafe-action-group"><ShareButton post={post}/><GlassIconButton tooltip={saved?"Remover dos salvos":"Salvar para depois"} className="cafe-action-button cafe-save-button" aria-pressed={saved} disabled={busy} onClick={()=>void toggle("save")}><Bookmark size={20} fill={saved?"#FFFFFF":"none"} stroke={saved?"#FFFFFF":"currentColor"} style={saved?{filter:"drop-shadow(0 0 0.6px #444)"}:undefined}/></GlassIconButton></div>{message&&<span role="status" className="cafe-action-status">{message}</span>}</div>;
}
function Cover({post,priority=false}:{post:Post;priority?:boolean}){const [failed,setFailed]=useState(false);if(!post.image_url||post.paragraphs.length<=1)return null;return failed?<div className="cafe-cover cafe-cover-fallback" role="img" aria-label={post.image_alt||"Imagem indisponível"}><span>Imagem indisponível</span></div>:<img className="cafe-cover" src={post.image_url} alt={post.image_alt??""} width={597} height={337} loading={priority?"eager":"lazy"} fetchPriority={priority?"high":"auto"} decoding="async" onError={()=>setFailed(true)}/>;}
type FeedReturn={path:string;slug:string;top:number;offset:number;scrollY?:number;at?:number;entryKey?:string;posts?:Post[];more?:boolean};
let pendingFeedReturn:FeedReturn|null=null;
const currentEntryKey=()=>String(history.state?.__TSR_key??history.state?.key??"");
const FEED_RETURN="cafe-feed-return-v2";
function readFeedReturn():FeedReturn|null{
 try{const v=pendingFeedReturn??JSON.parse(sessionStorage.getItem(FEED_RETURN)??"null");return v&&typeof v.path==="string"&&/^\/(?:em-alta|atualizacoes|dicas|explorar|novidades|topico\/[a-z0-9-]+)?(?:\?[^#]*)?$/.test(v.path)&&typeof v.slug==="string"&&/^[a-z0-9-]+$/.test(v.slug)&&Number.isFinite(v.top)&&Number.isSafeInteger(v.offset)&&v.offset>=0&&typeof v.at==="number"&&Date.now()-v.at<30*60*1000?v:null;}catch{return null;}
}
function mobileCardClick(e:MouseEvent,target:Element){return plainClick(e)&&window.matchMedia("(max-width:700px)").matches&&!target.closest("a,button,input,textarea,select,label,summary,[role=button],[contenteditable=true],[data-no-card-nav]")&&!window.getSelection()?.toString();}
function plainClick(e:MouseEvent){return e.button===0&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!e.shiftKey&&!e.defaultPrevented;}
function returnToFeed(e:MouseEvent<HTMLAnchorElement>,slug:string,router:ReturnType<typeof useRouter>){
 if(!plainClick(e))return;
 const saved=readFeedReturn();
 let fromPrevious=false;
 try{const ref=new URL(document.referrer);fromPrevious=!!saved&&ref.origin===location.origin&&ref.pathname+ref.search===saved.path;}catch{}
 if(saved?.slug===slug&&(pendingFeedReturn===saved||fromPrevious)&&history.length>1){
  e.preventDefault();try{sessionStorage.setItem("cafe-feed-return-explicit",slug);}catch{}router.history.back();return;
 }
 e.preventDefault();void router.navigate({to:"/",search:{page:1,q:""}});
}
export function PostCard({post,onSavedChange,priority=false}:{post:Post;onSavedChange?:(saved:boolean)=>void;priority?:boolean}){const router=useRouter();const preview=useCommentPreview(post);return <article className="cafe-post" onClick={e=>{if(e.target instanceof Element&&mobileCardClick(e,e.target)){e.preventDefault();void router.navigate({to:"/noticia/$slug",params:{slug:post.slug}});}}} data-feed-slug={post.slug} data-post-id={post.demo?undefined:post.id}><div className="cafe-post-content"><div className="cafe-post-inner"><Author post={post} priority={priority}/><h2><a className="cafe-title-hover" href={postHref(post)} aria-label={post.title}>{post.title}</a></h2><p className="cafe-summary">{post.summary}</p>{(post.paragraphs.length>1||post.youtube_id||post.video_url)&&<a className="cafe-read" href={postHref(post)}>{post.youtube_id||post.video_url?"Ler e assistir":"Ler mais"}</a>}{post.image_url&&<a href={postHref(post)} aria-label={"Ler "+post.title}><Cover post={post} priority={priority}/></a>}<Actions post={post} onSavedChange={onSavedChange} commentCount={preview.count}/><CommentPreview post={post} preview={preview}/></div></div></article>;}
export function Timeline({initial,mode="feed",topic="",query="",showNewsletter=true,heading="",startOffset=0}:{initial:Post[];mode?:FeedMode;topic?:string;query?:string;showNewsletter?:boolean;heading?:string;startOffset?:number}){
 const router=useRouter();const auth=useAuth();const showSignup=showNewsletter&&auth.ready&&!auth.session?.username&&!auth.session?.newsletter_active;
 const [posts,setPosts]=useState(initial),[offset,setOffset]=useState(startOffset+initial.length),[more,setMore]=useState(initial.length===pageSize),[busy,setBusy]=useState(false),[error,setError]=useState("");const sentinel=useRef<HTMLDivElement>(null),loading=useRef(false),pendingFeed=useRef<AbortController|null>(null);const [restore,setRestore]=useState<FeedReturn|null>(null);const timeline=useRef<HTMLDivElement>(null);
 useEffect(()=>()=>{pendingFeed.current?.abort();pendingFeed.current=null;loading.current=false;},[]);
 useEffect(()=>{pendingFeed.current?.abort();pendingFeed.current=null;loading.current=false;setBusy(false);setPosts(initial);setOffset(startOffset+initial.length);setMore(initial.length===pageSize);},[initial,startOffset]);
 async function load(){if(loading.current||!more)return;loading.current=true;const controller=new AbortController();pendingFeed.current=controller;setBusy(true);setError("");try{const rows=await feed(mode,topic,query,offset,controller.signal);if(controller.signal.aborted)return;setOffset(v=>v+rows.length);setPosts(v=>{const ids=new Set(v.map(p=>p.id));return [...v,...rows.filter(p=>!ids.has(p.id))];});setMore(rows.length===pageSize);}catch(e){if(!controller.signal.aborted)setError(e instanceof Error?e.message:"Erro ao carregar.");}finally{if(pendingFeed.current===controller){pendingFeed.current=null;loading.current=false;if(!controller.signal.aborted)setBusy(false);}}}
 useEffect(()=>{
  function recover(persisted=false){
  const saved=readFeedReturn();if(!saved||saved.path!==location.pathname+location.search)return;
  let explicit=false,fromArticle=false;
  try{explicit=sessionStorage.getItem("cafe-feed-return-explicit")===saved.slug;sessionStorage.removeItem("cafe-feed-return-explicit");const ref=new URL(document.referrer);fromArticle=ref.origin===location.origin&&ref.pathname==="/noticia/"+saved.slug;}catch{}
  const back=performance.getEntriesByType("navigation").some(n=>(n as PerformanceNavigationTiming).type==="back_forward");
  if((explicit||fromArticle||back||persisted||pendingFeedReturn===saved)&&(!saved.entryKey||!currentEntryKey()||saved.entryKey===currentEntryKey())){
   // Restore position, never restore old article objects after editorial withdrawal.
   setError("");setBusy(false);setRestore({...saved});pendingFeedReturn=null;try{sessionStorage.removeItem(FEED_RETURN);}catch{}
  }
  }
  const onShow=(e:PageTransitionEvent)=>recover(e.persisted);
  const onPop=()=>recover(true);
  recover();window.addEventListener("pageshow",onShow);window.addEventListener("popstate",onPop);
  return()=>{window.removeEventListener("pageshow",onShow);window.removeEventListener("popstate",onPop);};
 },[mode,query,startOffset]);
 useEffect(()=>{
  if(!restore)return;
  const card=timeline.current?.querySelector<HTMLElement>('[data-feed-slug="'+restore.slug+'"]');
  if(card){let frame=0;let attempts=0;const adjust=()=>{window.scrollTo({top:window.scrollY+card.getBoundingClientRect().top-restore.top,behavior:"instant"});if(++attempts<4)frame=requestAnimationFrame(adjust);else setRestore(null);};frame=requestAnimationFrame(adjust);return()=>cancelAnimationFrame(frame);}
  if(error||!more||offset>=restore.offset+pageSize*2){if(Number.isFinite(restore.scrollY))window.scrollTo({top:restore.scrollY,behavior:"instant"});setRestore(null);return;}
  if(!busy&&!loading.current)void load();
 },[restore,offset,posts,more,busy,error]);
 function rememberFeedClick(e:MouseEvent<HTMLDivElement>){
  if(!plainClick(e))return;
  const target=e.target;if(!(target instanceof Element))return;
  const card=target.closest<HTMLElement>("[data-feed-slug]");
  const slug=card?.dataset.feedSlug;if(!slug||!card)return;
  const direct=target.closest<HTMLAnchorElement>("a[href]");const link=direct??(mobileCardClick(e,target)?card.querySelector<HTMLAnchorElement>("h2 a[href]"):null);
  if(!link||link.origin!==location.origin||link.pathname!=="/noticia/"+slug||link.target&&link.target!=="_self")return;
  const snapshot:FeedReturn={path:location.pathname+location.search,slug,top:card.getBoundingClientRect().top,offset,scrollY:window.scrollY,at:Date.now(),entryKey:currentEntryKey(),more};
  pendingFeedReturn=snapshot;
  try{const serialized=JSON.stringify(snapshot);sessionStorage.setItem(FEED_RETURN,serialized.length<700000?serialized:JSON.stringify({...snapshot,posts:undefined}));}catch{}
  e.preventDefault();void router.navigate({to:"/noticia/$slug",params:{slug},hash:link.hash.slice(1)}).catch(()=>{window.location.assign(link.href);});
 }
 useEffect(()=>{if(restore||!sentinel.current||!more||error||typeof IntersectionObserver==="undefined")return;const observer=new IntersectionObserver(v=>{if(v.some(e=>e.isIntersecting))void load();},{rootMargin:"240px"});observer.observe(sentinel.current);return()=>observer.disconnect();},[offset,more,error,restore]);
 useEffect(()=>{
  if(typeof IntersectionObserver==="undefined"||!timeline.current)return;
  const seen=new Set<string>(),pending=new Set<string>();let timer:number|undefined;let sending=false;let disposed=false;
  const flush=async()=>{timer=undefined;if(disposed||sending||!pending.size||readCookieChoice()!=="analytics")return;sending=true;const ids=[...pending].slice(0,40);ids.forEach(id=>pending.delete(id));try{await api("views",{ids});}catch{ids.forEach(id=>seen.delete(id));}finally{sending=false;if(!disposed&&pending.size)timer=window.setTimeout(()=>void flush(),800);}};
  const observer=new IntersectionObserver(entries=>{if(readCookieChoice()!=="analytics")return;for(const entry of entries){const id=(entry.target as HTMLElement).dataset.postId;if(entry.isIntersecting&&id&&!seen.has(id)){seen.add(id);pending.add(id);}}if(pending.size&&timer===undefined&&!sending)timer=window.setTimeout(()=>void flush(),800);},{threshold:0.35});
  function observe(){observer.disconnect();if(readCookieChoice()==="analytics")timeline.current?.querySelectorAll<HTMLElement>("[data-post-id]").forEach(el=>observer.observe(el));else{pending.clear();seen.clear();}}
  observe();window.addEventListener(COOKIE_CHOICE_EVENT,observe);return()=>{disposed=true;observer.disconnect();window.removeEventListener(COOKIE_CHOICE_EVENT,observe);if(timer!==undefined)clearTimeout(timer);};
 },[posts]);
 const next=new URLSearchParams({page:String(Math.floor(offset/pageSize)+1)});if(query)next.set("q",query);
 return <><SearchBox query={query}/>{heading?<h1 className="cafe-heading">{heading}</h1>:(mode==="latest"||mode==="trending"||mode==="tips"||mode==="updates")?<h1 className="cafe-search-sr">{mode==="latest"?"Últimas publicações":mode==="trending"?"Em alta":mode==="tips"?"Dicas":"Atualizações"}</h1>:null}{!posts.length&&<><p className="cafe-empty">Nenhuma publicação encontrada.</p>{showSignup&&mode==="feed"&&!query&&<Newsletter/>}</>}<div className="cafe-timeline" ref={timeline} onClickCapture={rememberFeedClick}>{posts.map((post,i)=><Fragment key={post.id}><PostCard post={post} priority={i===0}/>{showSignup&&(i===0||i%5===0)&&<Newsletter/>}</Fragment>)}</div>{more&&<div ref={sentinel} className="cafe-more"><a href={"?"+next.toString()} onClick={e=>{e.preventDefault();void load();}}>{busy?"Carregando...":"Carregar mais"}</a></div>}{error&&<p role="status" className="cafe-feed-recovery">Mais publicações serão carregadas quando a conexão voltar. <button type="button" onClick={()=>void load()}>Tentar novamente</button></p>}{posts.length>0&&!more&&<p className="cafe-end">Você está em dia com seu café.</p>}</>;
}
function PublicationAge({publishedAt}:{publishedAt:string|null}){
 const [now,setNow]=useState(()=>Date.now());
 useEffect(()=>{setNow(Date.now());const timer=window.setInterval(()=>setNow(Date.now()),60000);return()=>window.clearInterval(timer);},[publishedAt]);
 const label=relativePublicationLabel(publishedAt,now);
 return publishedAt&&label?<time className="cafe-article-time" dateTime={publishedAt} suppressHydrationWarning>{label}</time>:null;
}
export function Article({post}:{post:Post}){const router=useRouter();const auth=useAuth();const [commentCount,setCommentCount]=useState(0);useEffect(()=>{if(post.demo)return;let recorded=false;function record(){if(recorded||readCookieChoice()!=="analytics")return;recorded=true;let fromFeed=false;try{const ref=new URL(document.referrer);fromFeed=ref.origin===location.origin&&ref.pathname!==location.pathname;}catch{}void api("read",{id:post.id,from_feed:fromFeed}).catch(()=>{recorded=false;});}record();window.addEventListener(COOKIE_CHOICE_EVENT,record);return()=>window.removeEventListener(COOKIE_CHOICE_EVENT,record);},[post.id,post.demo]);return <><a href="/" className="cafe-back" onClick={e=>returnToFeed(e,post.slug,router)}><ArrowLeft size={16}/> Voltar para Feed</a><article className="cafe-article"><h1>{post.title}</h1><Cover post={post} priority/><div className="cafe-article-byline"><Author post={post}/><PublicationAge publishedAt={post.published_at}/></div><div className="cafe-body">{isGuide(post.paragraphs)?<GuideContent body={guideBody(post.paragraphs)}/>:post.paragraphs.map((p,i)=><p key={i}>{p}</p>)}</div>{(post.youtube_id||post.video_url)&&<CafeVideo key={post.id} post={post}/>}<a className="cafe-article-topic" href={topicHref(post.topic)}>#{topicName(post.topic)}</a><p className="cafe-source">Fonte: <a target="_blank" rel="noopener noreferrer" href={post.source_url}>{post.source_name}</a></p><Actions post={post} commentCount={commentCount}/>{!post.demo&&<CommentSection key={post.id} post={post} session={auth.session} ready={auth.ready} openAuth={()=>auth.open()} onCount={setCommentCount}/>}</article><Newsletter/></>;}
export function Saved(){const auth=useAuth();const [posts,setPosts]=useState<Post[]>([]),[busy,setBusy]=useState(false),[error,setError]=useState("");const prompted=useRef(false);
 useEffect(()=>{if(auth.ready&&!auth.session?.username&&!prompted.current){prompted.current=true;auth.open();}},[auth.ready,auth.session?.username,auth.open]);
 useEffect(()=>{let alive=true;setPosts([]);setBusy(false);if(auth.session?.username){setBusy(true);void api<Post[]>("saved").then(p=>{if(alive)setPosts(p);}).catch(e=>{if(alive)setError(e.message);}).finally(()=>{if(alive)setBusy(false);});}return()=>{alive=false;};},[auth.session?.email,auth.session?.username]);
 return <>{!auth.ready||busy?<CafeDataLoading label="Carregando publicações salvas"/>:!auth.session?.username?<div className="cafe-empty"><p>Entre ou conclua seu cadastro para acessar suas publicações salvas.</p><button className="cafe-primary" onClick={()=>auth.open()}>Entrar com Google</button></div>:error?<p role="alert">{error}</p>:posts.length?posts.map((p,i)=><PostCard post={p} priority={i===0} key={p.id} onSavedChange={saved=>{if(!saved)setPosts(old=>old.filter(x=>x.id!==p.id));}}/>):<p className="cafe-empty">Você ainda não guardou nenhuma publicação.</p>}</>;
}
function DailyItem({item,index}:{item:EditionItem;index:number}){
 const cover=editionImage(item);const [failed,setFailed]=useState(false);
 if(!cover.image_url||failed)return null;
 return <section className="cafe-daily-item" onClick={e=>{if(e.target instanceof Element&&mobileCardClick(e,e.target))e.currentTarget.querySelector<HTMLAnchorElement>("h3 a[href]")?.click();}}><div className="cafe-daily-inner"><h3><a className="cafe-title-hover" href={"/noticia/"+item.slug}><span className="cafe-daily-number">{String(index+1).padStart(2,"0")}.</span>{" "}{item.title}</a></h3><p>{item.summary}</p><a className="cafe-read" href={"/noticia/"+item.slug}>Ler mais <ArrowLeft size={13} className="cafe-daily-arrow" aria-hidden="true"/></a><a className="cafe-daily-cover-link" href={"/noticia/"+item.slug} aria-label={"Ler "+item.title}><img className="cafe-cover cafe-daily-cover" src={cover.image_url} alt={cover.image_alt??item.title} width={640} height={360} loading={index===0?"eager":"lazy"} fetchPriority={index===0?"high":"auto"} decoding="async" onError={()=>setFailed(true)}/></a></div></section>;
}
export function Daily({edition}:{edition:Edition|null}){return <><article className="cafe-daily-edition"><header className="cafe-daily-header"><span className="cafe-daily-mark"><CafeIcon name="dose-do-dia"/></span><div className="cafe-daily-heading"><h1>Dose do dia</h1></div>{edition&&<div className="cafe-daily-meta"><time dateTime={edition.published_at}>{editionLabel(edition)}</time></div>}</header>{edition?<><div className="cafe-daily-introduction"><h2>{edition.title}</h2></div><div className="cafe-daily-list">{edition.items.filter(p=>editionImage(p).image_url!==null).map((p,i)=><DailyItem key={p.slug+":"+p.image_url} item={p} index={i}/>)}</div><p className="cafe-daily-signoff">Até a próxima dose.</p></>:<p className="cafe-empty">A primeira dose diária será publicada em breve.</p>}</article><Newsletter/></>;}
export function Contact(){const [status,setStatus]=useState(""),[busy,setBusy]=useState(false),[token,setToken]=useState(""),[attempt,setAttempt]=useState(0);async function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();if(!token||busy)return;const form=e.currentTarget;const values=Object.fromEntries(new FormData(form));setBusy(true);setStatus("");try{await api("contact",{...values,turnstile_token:token});form.reset();setStatus("Mensagem recebida. Obrigado pelo contato!");}catch(e){setStatus(e instanceof Error?e.message:"Não foi possível enviar.");}finally{setBusy(false);setToken("");setAttempt(n=>n+1);}}return <><h1 className="cafe-heading">Fale Conosco</h1><p>Tem uma dúvida, sugestão ou novidade para compartilhar? Escreva para nossa equipe.</p><form className="cafe-form cafe-contact-form" onSubmit={submit}><label>Nome<input name="name" required maxLength={120}/></label><label>E-mail<input name="email" type="email" required maxLength={254}/></label><label>Assunto<input name="subject" required maxLength={160}/></label><label>Mensagem<textarea name="message" required rows={6} maxLength={3000}/></label><input name="website" tabIndex={-1} autoComplete="off" className="cafe-honeypot"/><ContactTurnstile onToken={setToken} attempt={attempt}/><button className="cafe-primary" disabled={busy||!configured||!token}>{busy?"Enviando...":"Enviar mensagem"}</button>{!configured&&<p>Envio disponível após a configuração do serviço.</p>}{status&&<p role="status">{status}</p>}</form></>;}
