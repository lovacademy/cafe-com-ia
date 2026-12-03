import {describe,it,expect,vi,afterEach} from "vitest";
import {buildSitemap,sitemap,robots} from "@/lib/cafe-seo";
const now=new Date("2026-12-02T23:00:00Z");
const row=(slug:string,date:string,title="Notícia & IA")=>({slug,published_at:date,title,image_url:"https://assets.cafecomia.cc/covers/test.webp?a=1&b=2"});
describe("Cafe sitemap",()=>{
 afterEach(()=>vi.unstubAllGlobals());
 it("uses publication dates, escapes XML and omits stale/future/duplicate news",()=>{
  const recent=row("noticia","2026-12-02T12:00:00Z");
  const xml=buildSitemap([recent,recent,row("antiga","2026-11-29T12:00:00Z"),row("futura","2026-12-03T00:00:00Z")],true,now);
  expect(xml.match(/<news:news>/g)).toHaveLength(1);
  expect(xml).toContain("<news:language>pt</news:language>");
  expect(xml).toContain("<news:title>Notícia &amp; IA</news:title>");
  expect(xml).not.toContain("/noticia/antiga");
  expect(xml).not.toContain("/noticia/futura");
 });
 it("caps news at 1000",()=>expect(buildSitemap(Array.from({length:1001},(_,i)=>row("artigo-"+i,"2026-12-02T12:00:00Z")),true,now).match(/<news:news>/g)).toHaveLength(1000));
 it("retains older public articles in general sitemap and escapes image query",()=>{
  const xml=buildSitemap([row("antiga","2026-11-29T12:00:00Z")],false,now);
  expect(xml).toContain("/noticia/antiga");
  expect(xml).toContain("a=1&amp;b=2");
  expect(xml).not.toContain("<news:news>");
 });
 it("uses Worker bindings and filters news before querying",async()=>{
  const mock=vi.fn(async()=>Response.json([]));vi.stubGlobal("fetch",mock);
  const res=await sitemap(new Request("https://cafecomia.cc/news-sitemap.xml"),{SUPABASE_URL:"https://example.supabase.co",SUPABASE_ANON_KEY:"test-anon"});
  expect(res.status).toBe(200);
  expect(res.headers.get("content-type")).toContain("application/xml");
  const target=mock.mock.calls[0] as unknown as [URL,RequestInit];
  expect(target[0].searchParams.getAll("published_at")).toHaveLength(2);
  expect(await res.text()).toContain("<urlset");
 });
 it("returns retryable 503 on upstream failure instead of HTML or fake XML",async()=>{
  vi.stubGlobal("fetch",vi.fn(async()=>new Response("",{status:500})));
  const res=await sitemap(new Request("https://cafecomia.cc/sitemap.xml"),{SUPABASE_URL:"https://example.supabase.co",SUPABASE_ANON_KEY:"test-anon"});
  expect(res.status).toBe(503);expect(res.headers.get("retry-after")).toBe("60");
 });
 it("advertises both sitemap endpoints",async()=>{const r=await robots(new Request("https://cafecomia.cc/robots.txt")).text();expect(r).toContain("Sitemap: https://cafecomia.cc/sitemap.xml");expect(r).toContain("Sitemap: https://cafecomia.cc/news-sitemap.xml");});
});
