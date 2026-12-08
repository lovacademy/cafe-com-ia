import {describe,it,expect} from "vitest";
import {news,topics,filterNews,parseSearch,pageUrl,pageSize} from "@/lib/news";
describe("new editorial",()=>{
 it("has unique short articles with sources",()=>{expect(new Set(news.map(n=>n.slug)).size).toBe(news.length);for(const n of news){expect(n.body.join(" ").split(/\s+/).length).toBeLessThan(150);expect(n.source.url.startsWith("https://")).toBe(true);expect(topics.some(t=>t.slug===n.topic)).toBe(true);}});
 it("lists the Grok editorial topic",()=>{expect(topics).toContainEqual({slug:"grok",name:"Grok"});});
 it("filters categories and queries",()=>{expect(filterNews("claude").length).toBe(2);expect(filterNews(undefined,"Cloud").length).toBe(2);expect(filterNews(undefined,"inexistente")).toEqual([]);});
 it("keeps crawlable pagination",()=>{expect(news.length).toBeGreaterThan(pageSize);expect(pageUrl("/novidades",2,"Claude")).toBe("/novidades?page=2&q=Claude");expect(parseSearch({page:-1,q:"  Claude "})).toEqual({page:1,q:"Claude"});});
});
