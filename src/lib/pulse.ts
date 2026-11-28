
export type Post = {
  slug: string; title: string; body: string; tags: string[];
  kind: "Dica" | "Tutorial" | "Editorial"; date: string; featured?: boolean; image?: string;
};
export const posts: Post[] = [
  { slug: "bem-vindo-ao-pulse", title: "Um novo jeito de acompanhar a inteligência artificial.", kind: "Editorial", date: "2026-11-27", featured: true, tags: ["Inteligência Artificial", "LovAcademy"], body: "Menos ruído, mais conhecimento. O Pulse nasce para reunir ideias, ferramentas, tutoriais e descobertas sobre inteligência artificial em um só lugar.\n\nVocê não precisa criar uma conta para aprender. Explore os assuntos que mais interessam a você, leia publicações completas e compartilhe o que fizer sentido.\n\nA proposta é simples: tornar o aprendizado sobre IA mais próximo, prático e acessível." },
  { slug: "github-desde-o-primeiro-dia", title: "Use o GitHub desde o primeiro dia do seu projeto", kind: "Dica", date: "2026-11-26", tags: ["GitHub", "Lovable", "Desenvolvimento"], body: "Se você está criando um aplicativo com IA, conectar o projeto a um repositório desde o início é uma ótima prática. Você consegue acompanhar as mudanças, recuperar versões anteriores e trabalhar com outras ferramentas sem depender de uma única interface." },
  { slug: "do-prompt-ao-produto", title: "Do prompt ao produto: o que definir antes de começar", kind: "Tutorial", date: "2026-11-25", tags: ["ChatGPT", "Lovable", "Desenvolvimento"], body: "Antes de pedir para uma IA construir seu aplicativo, organize o problema que você quer resolver, quem vai usar a ferramenta e qual é a principal ação que essa pessoa precisa realizar.\n\n1. Escreva o objetivo em uma frase.\n2. Defina as telas e o fluxo principal.\n3. Escolha quais dados serão necessários.\n4. Crie uma primeira versão pequena e teste o fluxo real.\n\nUm bom projeto não começa com uma lista infinita de funcionalidades. Começa com uma hipótese clara e uma maneira de validá-la." },
  { slug: "automatize-uma-tarefa-por-vez", title: "Automatize uma tarefa por vez.", kind: "Dica", date: "2026-11-24", tags: ["Automação", "ChatGPT"], body: "Escolha uma tarefa repetitiva, documente as etapas e identifique quais delas podem ser automatizadas. Teste com exemplos reais antes de conectar a automação ao seu fluxo de trabalho." },
  { slug: "contexto-melhores-respostas", title: "Contexto é tão importante quanto o prompt", kind: "Dica", date: "2026-11-23", tags: ["Claude", "ChatGPT"], body: "Descreva o objetivo, forneça exemplos e explique quais restrições precisam ser respeitadas. Em vez de repetir instruções genéricas, mostre à IA como seria um bom resultado." },
];
export const topics = Array.from(new Set(posts.flatMap(p => p.tags))).map(name => ({name, count: posts.filter(p=>p.tags.includes(name)).length})).sort((a,b)=>b.count-a.count);
export const postPath = (p: Post) => "/publicacao/" + p.slug;
export const topicPath = (tag: string) => "/?topico=" + encodeURIComponent(tag);
export const formatDate = (date: string) => new Intl.DateTimeFormat("pt-BR", {day:"numeric",month:"short",year:"numeric",timeZone:"UTC"}).format(new Date(date+"T12:00:00Z"));
export const minutes = (p: Post) => Math.max(1, Math.ceil(p.body.split(/\s+/).length / 200));
