// Explicit legacy aliases; never guess redirects for unknown paths.
export const legacySlugs:Record<string,string>={
  "a-lovable-pode-criar-uma-conta-temporaria-para-testar-paginas-com-login-2c5452fcde": "a-lovable-pode-criar-uma-conta-temporaria-para-testar-paginas-com-login",
  "claude-agora-pode-enviar-arquivos-diretamente-para-aplicativos-conectados-b3d517db3c": "claude-agora-pode-enviar-arquivos-diretamente-para-aplicativos-conectados",
  "claude-ship-pode-revisar-corrigir-e-aprovar-pull-requests-do-github-d179140dd6": "claude-ship-pode-revisar-corrigir-e-aprovar-pull-requests-do-github",
  "como-economizar-creditos-de-ia-no-figma-sem-deixar-de-usar-os-recursos-8f8032833b": "como-economizar-creditos-de-ia-no-figma-sem-deixar-de-usar-os-recursos",
  "conheca-o-muse-agente-pessoal-da-meta-que-tambem-funciona-no-whatsapp-76df86539a": "conheca-o-muse-agente-pessoal-da-meta-que-tambem-funciona-no-whatsapp",
  "crie-paineis-de-vendas-conectados-ao-magento-e-squarespace-na-lovable-0236eea6db": "crie-paineis-de-vendas-conectados-ao-magento-e-squarespace-na-lovable",
  "encontre-seus-conectores-personalizados-e-servidores-mcp-em-um-so-lugar-na-lovable-62bfc8c0b0": "encontre-seus-conectores-personalizados-e-servidores-mcp-em-um-so-lugar-na-lovable",
  "mapas-do-google-integrados-a-lovable-agora-funcionam-no-seu-dominio-personalizado-2c0759b191": "mapas-do-google-integrados-a-lovable-agora-funcionam-no-seu-dominio-personalizado",
  "seu-site-na-lovable-agora-redireciona-automaticamente-para-o-dominio-principal-a7ff85e8b8": "seu-site-na-lovable-agora-redireciona-automaticamente-para-o-dominio-principal",
  "use-o-codex-para-investigar-erros-que-acontecem-depois-do-deploy-4e78459bac": "use-o-codex-para-investigar-erros-que-acontecem-depois-do-deploy"
};
const reverse=Object.fromEntries(Object.entries(legacySlugs).map(([old,clean])=>[clean,old]));
export const canonicalSlug=(slug:string)=>Object.prototype.hasOwnProperty.call(legacySlugs,slug)?legacySlugs[slug]:slug;
export const legacySlug=(slug:string)=>Object.prototype.hasOwnProperty.call(reverse,slug)?reverse[slug]:undefined;
