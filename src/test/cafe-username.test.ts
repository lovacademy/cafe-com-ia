import {describe,it,expect} from "vitest";
import {normalizeUsername} from "@/lib/cafe-username";
describe("Reader username",()=>{it("normalizes valid names",()=>expect(normalizeUsername("  Cafe_123 ")).toBe("cafe_123"));it.each(["ab","a b","a@b","___","admin","LovAcademy","cafecomia","a".repeat(25)])("rejects invalid or reserved %s",v=>expect(normalizeUsername(v)).toBeNull());});

it.each(["guilherme","livia","yago","amanda","guilhermecarvalho","MarkZukember","mark_zuckerberg","elon_musk","Trump","open_ai","google","chatgpt","Instagram","lov_academy"])("blocks reserved names and underscore variants: %s",v=>expect(normalizeUsername(v)).toBeNull());
it("allows ordinary unused-style handles",()=>expect(normalizeUsername("guilhermeodsgn")).toBe("guilhermeodsgn"));
