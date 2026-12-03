import {describe,it,expect} from "vitest";
import {GUIDE_MARKER,GUIDE_LIMIT,guideBody,isGuide,packGuide,parseGuide,safeGuideUrl} from "@/lib/cafe-guide";
describe("long-form guides",()=>{
 it("preserves existing article arrays and long guide contents",()=>{const body="## Aula\n\nPrimeiro passo\n\n"+String.fromCharCode(96).repeat(3)+"js\n\nconst x = 1;\n"+String.fromCharCode(96).repeat(3);const stored=packGuide(body);expect(stored).toEqual([GUIDE_MARKER,body]);expect(isGuide(stored)).toBe(true);expect(guideBody(stored)).toBe(body);expect(isGuide(["one","two"])).toBe(false);expect(guideBody(["one","two"])).toBe("one\n\ntwo");});
 it("preserves task states",()=>{expect(parseGuide("- [x] Feito\n- [ ] Pendente").map(x=>[x.kind,x.checked,x.text])).toEqual([["task",true,"Feito"],["task",false,"Pendente"]]);});
 it("rejects empty or excessive content",()=>{expect(()=>packGuide(" ")).toThrow();expect(()=>packGuide("x".repeat(GUIDE_LIMIT+1))).toThrow();});
 it("recognizes headings, lists, notes and code, retaining blank code lines",()=>{const fence=String.fromCharCode(96).repeat(3);const b=parseGuide("## Título\n\n- Item\n1. Passo\n> Nota\n"+fence+"js\nx\n\ny\n"+fence);expect(b.map(x=>x.kind)).toEqual(["heading","bullet","number","quote","code"]);expect(b[4].text).toBe("x\n\ny");});
 it("only allows safe https URLs and treats raw HTML as text",()=>{expect(safeGuideUrl("javascript:alert(1)")).toBeNull();expect(safeGuideUrl("https://user:pass@example.com/")).toBeNull();expect(parseGuide("<script>alert(1)</script>")[0].kind).toBe("paragraph");expect(parseGuide("![Capa](https://example.com/a.png)")[0].kind).toBe("image");});
});
