import {describe,it,expect,vi} from "vitest";
import {googleReaderRevenueScripts} from "@/lib/cafe-google-reader-revenue";
describe("Google Reader Revenue Manager",()=>{
 it("loads the official asynchronous script",()=>{
  expect(googleReaderRevenueScripts[0]).toEqual({src:"https://news.google.com/swg/js/v1/swg-basic.js",async:true,type:"application/javascript"});
 });
 it("uses the exact open-access configuration and initializes only once per document",()=>{
  const browser:{SWG_BASIC?:Array<(client:{init:ReturnType<typeof vi.fn>})=>void>}={};
  const run=new Function("self",googleReaderRevenueScripts[1].children!);
  run(browser);run(browser);
  expect(browser.SWG_BASIC).toHaveLength(1);
  const init=vi.fn();browser.SWG_BASIC![0]({init});
  expect(init).toHaveBeenCalledExactlyOnceWith({type:"NewsArticle",isPartOfType:["Product"],isPartOfProductId:"CAowt93NDA:openaccess",clientOptions:{theme:"light",lang:"pt-BR"}});
 });
});
