import {useState,type ChangeEvent} from "react";
import {useEditorialProfiles} from "@/components/ui/cafe-editorial-profiles";
import {type EditorialAuthor} from "@/lib/cafe";
async function optimize(file:File){
 if(!["image/png","image/jpeg","image/webp"].includes(file.type)||file.size>10*1024*1024)throw Error("Escolha uma imagem PNG, JPEG ou WebP de até 10 MB.");
 const bitmap=await createImageBitmap(file);try{
 const canvas=document.createElement("canvas");canvas.width=128;canvas.height=128;const ctx=canvas.getContext("2d");if(!ctx)throw Error("Não foi possível processar a imagem.");
 const side=Math.min(bitmap.width,bitmap.height);ctx.drawImage(bitmap,(bitmap.width-side)/2,(bitmap.height-side)/2,side,side,0,0,128,128);
 const avatar=canvas.toDataURL("image/webp",.78);if(!avatar.startsWith("data:image/webp;base64,")||avatar.length>36000)throw Error("Não foi possível otimizar a imagem.");
 return avatar;
 }finally{bitmap.close();}
}
function ProfileEditor({author,label}:{author:EditorialAuthor;label:string}){
 const {avatars,saveAvatar}=useEditorialProfiles();const [draft,setDraft]=useState(""),[busy,setBusy]=useState(false),[status,setStatus]=useState("");
 async function select(e:ChangeEvent<HTMLInputElement>){const file=e.currentTarget.files?.[0];if(!file)return;setStatus("");setBusy(true);try{setDraft(await optimize(file));}catch(e){setStatus(e instanceof Error?e.message:"Imagem inválida.");}finally{setBusy(false);}}
 async function save(){if(!draft)return;setBusy(true);setStatus("");try{await saveAvatar(author,draft);setDraft("");setStatus("Foto de perfil atualizada.");}catch(e){setStatus(e instanceof Error?e.message:"Não foi possível salvar.");}finally{setBusy(false);}}
 return <section className="cafe-profile-editor"><div className="cafe-profile-editor-head"><img src={draft||avatars[author]} width={72} height={72} alt={"Foto de "+label}/><div><h3>{label}</h3><p>{author==="manual"?"Publicações manuais":"Publicações automáticas"}</p></div></div><div className="cafe-form"><label>Foto de perfil<input type="file" accept="image/png,image/jpeg,image/webp" disabled={busy} onChange={e=>void select(e)}/></label><small>PNG, JPEG ou WebP · até 10 MB. Otimização automática para 128 × 128 px.</small><button type="button" className="cafe-primary" disabled={!draft||busy} onClick={()=>void save()}>{busy?"Aguarde...":"Salvar foto de perfil"}</button>{status&&<p role="status">{status}</p>}</div></section>;
}
export function CafeEditorialAdmin(){return <><h2>Perfis editoriais</h2><p>Personalize as duas fotos usadas em todas as publicações, inclusive nas últimas atualizações.</p><ProfileEditor author="manual" label="LovAcademy"/><ProfileEditor author="automatic" label="Café com IA"/></>;}
