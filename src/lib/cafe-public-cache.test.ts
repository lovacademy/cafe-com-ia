import {describe,it,expect,vi} from "vitest";
import {normalizePublicQuery,queryParams,cacheSeconds,upstreamQuery,emergencyPublic,readPublic} from "./cafe-public-cache";
import {youtubeId,approvedVideoUrl} from "./cafe-video";
describe("public cache contract",()=>{
 it("canonicalizes and limits queries",()=>{const q=normalizePublicQuery(new URLSearchParams("kind=feed&mode=latest&limit=3"));expect(q.limit).toBe(3);expect(queryParams(q).get("offset")).toBe("0");expect(upstreamQuery(q).body?.p_limit).toBe(3);});
 it("accepts Grok as a public feed topic",()=>{const q=normalizePublicQuery(new URLSearchParams("kind=feed&mode=latest&topic=grok"));expect(queryParams(q).get("topic")).toBe("grok");expect(upstreamQuery(q).body?.p_topic).toBe("grok");});
 it("never exposes private routes or arbitrary table names",()=>{for(const s of ["kind=saved","kind=feed&mode=saved","kind=feed&limit=100","kind=feed&offset=-1","kind=post&slug=../auth"])expect(()=>normalizePublicQuery(new URLSearchParams(s))).toThrow();});
 it("uses stable edition keys and excludes unbounded search from edge cache",()=>{expect(cacheSeconds({kind:"feed",q:"claude"})).toBe(0);expect(upstreamQuery({kind:"edition",date:"2026-11-29"}).path).not.toContain("published_at=lte");expect(cacheSeconds({kind:"post"})).toBe(0);});
 it("limits video providers",()=>{expect(youtubeId("https://youtu.be/dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");expect(youtubeId("https://www.youtube.com/watch?v=dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");expect(youtubeId("https://youtube.com.evil.example/watch?v=dQw4w9WgXcQ")).toBeNull();expect(approvedVideoUrl("https://media.example.com/videos/demo.mp4","https://media.example.com")).not.toBeNull();expect(approvedVideoUrl("https://evil.example/videos/demo.mp4","https://media.example.com")).toBeNull();});
});

describe("public feed contingency",()=>{
 it("preserves real posts and search filters",()=>{const rows=emergencyPublic({kind:"feed",mode:"feed",offset:0,limit:8}) as {slug:string;published_at:string}[];expect(rows.length).toBeGreaterThan(0);expect(rows.every(p=>!!p.slug&&!!p.published_at)).toBe(true);expect(emergencyPublic({kind:"feed",mode:"feed",q:"zzzzzz-no-real-match",offset:0,limit:8})).toEqual([]);expect(emergencyPublic({kind:"post",slug:rows[0].slug})).toHaveLength(1);});
 it("fails closed when publication status cannot be verified",async()=>{const mock=vi.spyOn(globalThis,"fetch").mockRejectedValue(new Error("offline"));try{await expect(readPublic<unknown[]>({kind:"feed",mode:"feed",offset:0,limit:8},{url:"https://cafe-contingency.invalid",key:"test",origin:"https://cafe-contingency.invalid"})).rejects.toThrow();}finally{mock.mockRestore();}});
});

describe("Worker request isolation",()=>{
 it("does not share an unfinished fetch between independent requests",async()=>{
  const cfg={url:"https://cafe-request-isolation.invalid",key:"test",origin:"https://cafe-request-isolation.invalid"};
  const q={kind:"feed" as const,mode:"feed",offset:0,limit:8};
  const releases:Array<(v:Response)=>void>=[];
  const mock=vi.spyOn(globalThis,"fetch").mockImplementation(()=>new Promise(resolve=>releases.push(resolve)));
  try{
   const first=readPublic<unknown[]>(q,cfg),second=readPublic<unknown[]>(q,cfg);
   await vi.waitFor(()=>expect(releases.length).toBe(2));
   releases[1](new Response(JSON.stringify([{slug:"second-request"}])));
   expect(await second).toEqual([{slug:"second-request"}]);
   releases[0](new Response(JSON.stringify([{slug:"first-request"}])));
   expect(await first).toEqual([{slug:"first-request"}]);
  }finally{for(const release of releases)release(new Response("[]"));mock.mockRestore();}
 });
});

describe("withdrawal regression",()=>{it("never serves previous feed or post after withdrawal",async()=>{const cfg={url:"https://withdrawn.invalid",key:"test",origin:"https://withdrawn.invalid"};const mock=vi.spyOn(globalThis,"fetch").mockResolvedValueOnce(new Response(JSON.stringify([{slug:"removed"}]))).mockResolvedValueOnce(new Response("[]"));try{const q={kind:"feed" as const,mode:"feed",offset:0,limit:8};expect(await readPublic(q,cfg)).toEqual([{slug:"removed"}]);expect(await readPublic(q,cfg)).toEqual([]);expect(mock).toHaveBeenCalledTimes(2);expect(upstreamQuery({kind:"post",slug:"removed"}).path).toContain("status=eq.published");}finally{mock.mockRestore();}});});
