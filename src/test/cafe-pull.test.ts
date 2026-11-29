import {describe,it,expect} from "vitest";
import {pullDistance,isRefreshGesture,resetsEditorialFeed,PULL_THRESHOLD} from "@/lib/cafe-pull";
describe("Mobile pull to refresh",()=>{
 it("resists movement and caps pull",()=>{expect(pullDistance(-30)).toBe(0);expect(pullDistance(100)).toBe(45);expect(pullDistance(500)).toBe(100);expect(pullDistance(150)).toBeGreaterThanOrEqual(PULL_THRESHOLD);});
 it("ignores upward and horizontal gestures",()=>{expect(isRefreshGesture(80,20)).toBe(false);expect(isRefreshGesture(0,-30)).toBe(false);expect(isRefreshGesture(5,40)).toBe(true);});
 it("resets editorial lists, not article or contact forms",()=>{for(const p of ["/","/explorar","/em-alta","/topico/claude","/para-depois"])expect(resetsEditorialFeed(p)).toBe(true);for(const p of ["/noticia/a","/fale-conosco","/admin","/legal"])expect(resetsEditorialFeed(p)).toBe(false);});
});
