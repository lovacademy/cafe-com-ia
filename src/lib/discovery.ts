import { stories, topics, topicName, type Story } from "./editorial";
export const clean = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/\bcloud\b/g,"claude").replace(/\bchat gpt\b/g,"chatgpt");
const stop = new Set("a o os as e de da do das dos no na nos nas em um uma uns umas para por com sem sobre qual quais que como quero gostaria saber mais me diga fale explica explique voce eu pode posso fazer usar utilizar ferramenta ia inteligencia artificial conteudo artigo artigos informacoes aprender conhecer buscar procurando isso essa esse ele ela dele dela".split(" "));
const words = (s:string): string[] => clean(s).match(/[a-z0-9]+/g) ?? [];
export function discover(question:string, previousTopic=""): {items:Story[];topic:string;message:string;related:boolean} {
 const tokens=words(question), normalized=clean(question);
 const explicit=topics.filter(t=>tokens.includes(t.slug)||tokens.includes(clean(t.name)));
 const isNews=/\b(noticias|novidades|atualizacoes|recentes|novo|novos|hoje)\b/.test(normalized);
 const context=explicit[0]?.slug ?? (isNews?"":topics.some(t=>t.slug===previousTopic)?previousTopic:"");
 const requested=new Set(explicit.map(t=>t.slug));
 const meaningful=tokens.filter(t=>t.length>2&&!stop.has(t)&&!topics.some(p=>p.slug===t||clean(p.name)===t)&&!["noticias","novidades","atualizacoes","recentes","novo","novos","hoje","ultimas","ultimos"].includes(t));
 const pool=stories.filter(s=>explicit.length?s.topics.some(t=>requested.has(t)):context?s.topics.some(t=>t===context):true);
 if(isNews) return {items:pool.slice(0,3),topic:context,message:"Ainda não há notícias com datas verificadas nesta prévia. Estes são os conteúdos de demonstração disponíveis"+(context?" sobre "+topicName(context):"")+".",related:true};
 if(!meaningful.length&&context) return {items:pool.slice(0,4),topic:context,message:"Separei os conteúdos disponíveis sobre "+topicName(context)+". Escolha um artigo ou me diga o que gostaria de entender melhor.",related:false};
 const rank=pool.map(s=>{const title=words(s.title), body=words(s.summary+" "+s.detail);
 const hits=meaningful.filter(w=>[...title,...body].some(v=>v===w||(w.length>4&&v.length>4&&v.slice(0,5)===w.slice(0,5))));
 const score=hits.reduce((sum,w)=>sum+(title.some(v=>v===w||(w.length>4&&v.slice(0,5)===w.slice(0,5)))?4:1),0);
 return {s,score,hits:hits.length};}).filter(x=>x.score>0).sort((a,b)=>b.score-a.score);
 // Specific unmet requests should not be presented as answers.
 const matches=rank.filter(x=>x.hits>=Math.max(1,Math.ceil(meaningful.length*.5))).slice(0,3).map(x=>x.s);
 if(matches.length)return {items:matches,topic:context||matches[0]?.topics[0]||"",message:"Encontrei "+(matches.length===1?"um artigo que pode ajudar":"alguns artigos que podem ajudar")+" com sua busca. Você pode abrir o conteúdo completo ou continuar perguntando.",related:false};
 return {items:context?pool.slice(0,2):[],topic:context,message:context?"Ainda não encontrei um artigo que responda especificamente a essa pergunta. Posso indicar estes outros conteúdos sobre "+topicName(context)+", ou você pode reformular a busca.":"Não encontrei um artigo sobre esse assunto na nossa base de demonstração. Experimente pesquisar uma ferramenta ou uma dúvida mais específica.",related:true};
}
