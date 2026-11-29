import {describe,it,expect} from "vitest";
import {normalizePublicQuery,queryParams,cacheSeconds,upstreamQuery} from "./cafe-public-cache";
import {youtubeId,approvedVideoUrl} from "./cafe-video";
describe("public cache contract",()=>{
 it("canonicalizes and limits queries",()=>{const q=normalizePublicQuery(new URLSearchParams("kind=feed&mode=latest&limit=3"));expect(q.limit).toBe(3);expect(queryParams(q).get("offset")).toBe("0");expect(upstreamQuery(q).body?.p_limit).toBe(3);});
 it("never exposes private routes or arbitrary table names",()=>{for(const s of ["kind=saved","kind=feed&mode=saved","kind=feed&limit=100","kind=feed&offset=-1","kind=post&slug=../auth"])expect(()=>normalizePublicQuery(new URLSearchParams(s))).toThrow();});
 it("uses stable edition keys and excludes unbounded search from edge cache",()=>{expect(cacheSeconds({kind:"feed",q:"claude"})).toBe(0);expect(upstreamQuery({kind:"edition",date:"2026-11-29"}).path).not.toContain("published_at=lte");expect(cacheSeconds({kind:"post"})).toBe(120);});
 it("limits video providers",()=>{expect(youtubeId("https://youtu.be/dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");expect(youtubeId("https://www.youtube.com/watch?v=dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");expect(youtubeId("https://youtube.com.evil.example/watch?v=dQw4w9WgXcQ")).toBeNull();expect(approvedVideoUrl("https://media.example.com/videos/demo.mp4","https://media.example.com")).not.toBeNull();expect(approvedVideoUrl("https://evil.example/videos/demo.mp4","https://media.example.com")).toBeNull();});
});
