import {describe,it,expect} from "vitest";
import {authorName,type Post} from "@/lib/cafe";
describe("Café com IA editorial identity",()=>{it("uses different author handles",()=>{const p={author:"manual"} as Post;expect(authorName(p)).toBe("@lovacademy");expect(authorName({...p,author:"automatic"})).toBe("@cafecomia.cc");});});
