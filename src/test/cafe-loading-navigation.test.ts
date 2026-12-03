import {describe,it,expect} from "vitest";
import {internalCafeHref} from "@/lib/cafe-loading-navigation";
const origin="https://cafecomia.cc/";
describe("global loader navigation",()=>{
 it("keeps public and administrative routes in the app",()=>{
  expect(internalCafeHref("/noticia/exemplo",origin)).toBe("/noticia/exemplo");
  expect(internalCafeHref("/backend/admin/guias",origin)).toBe("/backend/admin/guias");
  expect(internalCafeHref("/explorar?q=teste#main",origin)).toBe("/explorar?q=teste#main");
 });
 it("preserves native links and hash jumps",()=>{
  for(const url of ["#main","/","/api/cafe/public","/robots.txt","/cafe/logo.png","https://assets.cafecomia.cc/a.webp","https://example.org/","mailto:a@example.org"])expect(internalCafeHref(url,origin)).toBeNull();
 });
});
