import {describe,it,expect} from "vitest";
import {normalizeUsername} from "@/lib/cafe-username";
describe("Reader username",()=>{it("normalizes valid names",()=>expect(normalizeUsername("  Cafe_123 ")).toBe("cafe_123"));it.each(["ab","a b","a@b","___","admin","LovAcademy","cafecomia","a".repeat(25)])("rejects invalid or reserved %s",v=>expect(normalizeUsername(v)).toBeNull());});
