import {GUIDE_MARKER} from "./cafe-guide";
// The size bound limits request/storage costs, not the number of paragraphs.
export const ARTICLE_BODY_LIMIT=40000;
export function parseArticleParagraphs(body:unknown,input:unknown):string[]{
 let paragraphs:string[];
 if(typeof body==="string")paragraphs=body.trim().split(/\n\s*\n/).map(p=>p.trim()).filter(Boolean);
 else if(Array.isArray(input)&&input.every(p=>typeof p==="string"))paragraphs=(input as string[]).map(p=>p.trim()).filter(Boolean);
 else throw Error("Preencha o conteúdo da publicação.");
 if(!paragraphs.length||paragraphs.includes(GUIDE_MARKER))throw Error("Preencha o conteúdo da publicação.");
 if(paragraphs.join("\n\n").length>ARTICLE_BODY_LIMIT)throw Error("O conteúdo pode ter até 40.000 caracteres.");
 return paragraphs;
}
