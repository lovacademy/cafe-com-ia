export const topics = [
  { slug: "lovable", name: "Lovable" },
  { slug: "chatgpt", name: "ChatGPT" },
  { slug: "claude", name: "Claude" },
  { slug: "codex", name: "Codex" },
  { slug: "gemini", name: "Gemini" },
  { slug: "cursor", name: "Cursor" },
  { slug: "perplexity", name: "Perplexity" },
  { slug: "github", name: "GitHub" },
  { slug: "automacao", name: "Automação" },
] as const;
export type Topic = (typeof topics)[number]["slug"];
export type Story = {
  slug: string; title: string; summary: string; detail: string; topics: Topic[];
  source: { name: string; url: string }; image?: { url: string; alt: string; width: number; height: number; credit: string };
};
// Preview fixtures only. Replace with verified editorial records before launch.
export const stories: Story[] = [
  { slug: "lovable-github", title: "Por que conectar seu projeto Lovable ao GitHub?", summary: "O GitHub mantém o histórico das alterações do seu projeto. A integração permite trabalhar no código fora do editor e continuar evoluindo a aplicação com mais controle.", detail: "Antes de alterar uma funcionalidade importante, registre uma versão estável. Assim, você pode comparar mudanças e recuperar arquivos caso alguma alteração não funcione como esperado.", topics: ["lovable", "github"], source: {name:"Documentação da Lovable",url:"https://docs.lovable.dev/"} },
  { slug: "chatgpt-contexto", title: "Um bom contexto vale mais do que um prompt longo", summary: "Ao pedir uma tarefa ao ChatGPT, descreva o resultado esperado, forneça exemplos e informe as restrições. Um pedido específico reduz a necessidade de corrigir respostas depois.", detail: "Em vez de pedir apenas um texto melhor, informe para quem ele será escrito, o tom desejado e onde será publicado. Essas informações orientam a resposta.", topics: ["chatgpt"], source:{name:"Central de ajuda da OpenAI",url:"https://help.openai.com/"} },
  { slug: "claude-documentos", title: "Como organizar documentos antes de analisá-los com o Claude", summary: "Identifique os arquivos por nomes claros e explique quais informações deseja extrair. Dividir uma análise complexa em etapas facilita a revisão do resultado.", detail:"Peça referências aos trechos utilizados e confira os dados importantes no documento original. Evite enviar informações confidenciais sem verificar as políticas de tratamento dos dados.",topics:["claude"],source:{name:"Central de ajuda do Claude",url:"https://support.claude.com/"} },
  { slug: "codex-revisao", title: "Codex: o que revisar antes de aceitar uma alteração no código", summary:"Leia as mudanças, confira os testes e verifique se o resultado atende ao requisito original. A revisão continua sendo importante mesmo quando o código é gerado por IA.",detail:"Dê atenção especial a autenticação, tratamento de erros e dependências. Alterações menores e bem descritas tornam a revisão mais simples.",topics:["codex","github"],source:{name:"Documentação do Codex",url:"https://developers.openai.com/codex/"} },
  { slug: "gemini-perguntas", title: "Como fazer perguntas mais precisas ao Gemini", summary:"Separe a pergunta principal das informações de apoio. Quando houver mais de um objetivo, descreva a ordem de prioridade para orientar a resposta.",detail:"Solicite o formato que será útil para você, como um resumo, uma tabela ou uma explicação em etapas. Confira informações que dependam de fontes externas.",topics:["gemini"],source:{name:"Central de ajuda do Gemini",url:"https://support.google.com/gemini/"} },
  { slug: "automacao-fluxos", title: "O primeiro passo para automatizar uma tarefa repetitiva",summary:"Mapeie o que inicia a tarefa, quais dados são necessários e qual resultado deve ser entregue. Só depois escolha a ferramenta que executará o fluxo.",detail:"Comece com uma tarefa simples, defina como lidar com falhas e teste exemplos reais antes de colocar a automação em uso.",topics:["automacao"],source:{name:"Documentação do GitHub Actions",url:"https://docs.github.com/actions"} },
  { slug: "cursor-contexto",title:"Cursor: como delimitar uma mudança no projeto",summary:"Indique o arquivo ou componente que precisa mudar e explique o comportamento que deve ser preservado. Isso ajuda a manter a alteração concentrada.",detail:"Revise o diff e execute os testes relevantes antes de integrar as mudanças.",topics:["cursor"],source:{name:"Documentação do Cursor",url:"https://cursor.com/docs"} },
  { slug: "perplexity-fontes",title:"Perplexity: por que abrir as fontes de uma resposta",summary:"Uma resposta acompanhada de referências é um ponto de partida para pesquisa. Abra as fontes, confira a data e verifique se elas realmente sustentam a afirmação.",detail:"Para informações importantes, compare mais de uma fonte e dê preferência à documentação original.",topics:["perplexity"],source:{name:"Central de ajuda do Perplexity",url:"https://www.perplexity.ai/help-center"} },
  { slug: "lovable-componentes",title:"Organize os componentes antes de expandir seu aplicativo",summary:"Defina padrões para botões, campos e espaçamentos. Reutilizar componentes torna a interface mais consistente e reduz o retrabalho.",detail:"Registre decisões de design e preserve os componentes já aprovados ao solicitar novas telas.",topics:["lovable"],source:{name:"Documentação da Lovable",url:"https://docs.lovable.dev/"} },
  { slug: "chatgpt-verificacao",title:"Quando vale a pena pedir fontes ao ChatGPT?",summary:"Informações que mudam com frequência, como preços, regras e versões de software, merecem verificação em fontes atualizadas.",detail:"Compare a data de publicação das referências e diferencie fatos confirmados de interpretações.",topics:["chatgpt"],source:{name:"Central de ajuda da OpenAI",url:"https://help.openai.com/"} },
  { slug: "codex-testes",title:"Por que os testes fazem parte de um bom pedido ao Codex",summary:"Descreva como verificar a mudança esperada. Um critério de aceitação claro permite avaliar se o comportamento implementado atende ao pedido.",detail:"Inclua casos de erro e condições de limite, além do cenário principal.",topics:["codex"],source:{name:"Documentação do Codex",url:"https://developers.openai.com/codex/"} },
  { slug: "claude-resumos",title:"Resumos de IA: preserve os detalhes que realmente importam",summary:"Ao resumir uma informação, indique o que não deve ser perdido, como valores, datas, ressalvas e condições.",detail:"Revise o resumo ao lado da fonte para garantir que as conclusões não foram alteradas.",topics:["claude"],source:{name:"Central de ajuda do Claude",url:"https://support.claude.com/"} },
];
export const pageSize = 5;
export const topicName = (slug: string) => topics.find(t => t.slug === slug)?.name ?? slug;
export const topicHref = (slug: string) => "/topico/" + slug;
export const storyHref = (slug: string) => "/noticia/" + slug;
export function getSearch(search: Record<string, unknown>) {
  const n = Number(search["page"] ?? 1);
  return { page: Number.isSafeInteger(n) && n > 0 ? Math.min(n, 10000) : 1, q: typeof search["q"] === "string" ? search["q"].trim().slice(0, 400) : "" };
}
const normalize = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
export function filterStories(topic?: string, query = "") {
  const q = normalize(query.replace(/^#/, ""));
  return stories.filter(s => (!topic || s.topics.some(t => t === topic)) && (!q || normalize([s.title,s.summary,s.detail,...s.topics.map(topicName)].join(" ")).includes(q)));
}
export function pageHref(base: string, page: number, q = "") {
  const p = new URLSearchParams();
  if (page > 1) p.set("page", String(page));
  if (q) p.set("q", q);
  return base + (p.size ? "?" + p.toString() : "");
}
