import {describe,it,expect} from "vitest";
import {parseArticleParagraphs,ARTICLE_BODY_LIMIT} from "@/lib/cafe-article-body";
describe("free article body",()=>{
 it("accepts a single paragraph and arbitrary paragraph counts",()=>{
  for(const count of [1,2,3,4,10,100]){const list=Array.from({length:count},(_,i)=>"Parágrafo "+i);expect(parseArticleParagraphs(list.join("\n\n"),null)).toEqual(list);expect(parseArticleParagraphs(null,list)).toEqual(list);}
 });
 it("does not impose the old paragraph size limit",()=>expect(parseArticleParagraphs("a".repeat(10000),null)).toHaveLength(1));
 it("rejects empty, invalid, reserved or oversized body",()=>{for(const v of [" \n\n ","::cafe-guide-v1::","x".repeat(ARTICLE_BODY_LIMIT+1)])expect(()=>parseArticleParagraphs(v,null)).toThrow();expect(()=>parseArticleParagraphs(null,[123])).toThrow();});
});
