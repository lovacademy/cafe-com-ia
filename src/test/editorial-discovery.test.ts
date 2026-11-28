import { describe, expect, it } from "vitest";
import { discover } from "@/lib/discovery";
import { filterStories, getSearch, pageHref, pageSize, stories } from "@/lib/editorial";

describe("Editorial preview rules",()=>{
 it("keeps the previous tool as context for a follow-up",()=>{
  const first=discover("Claude");
  const followup=discover("E documentos?",first.topic);
  expect(followup.topic).toBe("claude");
  expect(followup.items.map(s=>s.slug)).toContain("claude-documentos");
 });
 it("only recommends records from the existing editorial base",()=>{
  const result=discover("Lovable");
  expect(result.items.map(s=>s.slug)).toEqual(["lovable-github","lovable-componentes"]);
  expect(result.items.every(s=>stories.includes(s))).toBe(true);
 });
 it("does not claim verified launches in the demonstration news",()=>{
  const result=discover("Novidades");
  expect(result.related).toBe(true);
  expect(result.items.map(s=>s.slug)).toEqual(["lovable-github","chatgpt-contexto","claude-documentos"]);
 });
 it("keeps topic filtering and native pagination",()=>{
  expect(filterStories("claude").map(s=>s.slug)).toEqual(["claude-documentos","claude-resumos"]);
  expect(pageSize).toBe(5);
  expect(pageHref("/",2)).toBe("/?page=2");
  expect(getSearch({page:"2",q:" Claude "})).toEqual({page:2,q:"Claude"});
 });
 it("understands Cloud as Claude and does not invent image articles",()=>{
  expect(discover("Cloud").topic).toBe("claude");
  const missing=discover("Como gerar imagens no Claude?");
  expect(missing.related).toBe(true);
  expect(missing.message).toContain("Ainda não encontrei");
 });
 it("rejects unknown topic context and keeps new canonical navigation",()=>{
  expect(discover("qualquer coisa", "unknown").topic).toBe("");
  expect(pageHref("/novidades",2,"Claude")).toBe("/novidades?page=2&q=Claude");
 });
});