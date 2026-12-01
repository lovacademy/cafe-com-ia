import {describe,it,expect} from "vitest";import {cropGeometry,AVATAR_SIZE,encodeAvatar} from "./cafe-avatar-crop";
describe("avatar crop",()=>{it("covers a square with a landscape image",()=>{expect(cropGeometry(400,200,1,{x:0,y:0})).toEqual({w:2,h:1,x:0,y:0,left:-.5,top:0});});it("clamps dragging so no empty pixels are exposed",()=>{const g=cropGeometry(200,400,2,{x:9,y:-9});expect(g.left).toBe(0);expect(g.top+g.h).toBe(1);expect(AVATAR_SIZE).toBe(200);});});

describe("avatar encoding compatibility",()=>{
 const canvas=(fn:(type:string)=>Blob|null)=>({toBlob:(cb:(b:Blob|null)=>void,type:string)=>cb(fn(type))}) as unknown as HTMLCanvasElement;
 it("prefers WebP when supported",async()=>{expect((await encodeAvatar(canvas(type=>new Blob(["photo"],{type})))).type).toBe("image/webp");});
 it("falls back to JPEG when WebKit returns PNG for WebP",async()=>{expect((await encodeAvatar(canvas(type=>new Blob(["photo"],{type:type==="image/webp"?"image/png":type})))).type).toBe("image/jpeg");});
 it("falls back to JPEG if WebP encoder returns null",async()=>{expect((await encodeAvatar(canvas(type=>type==="image/webp"?null:new Blob(["photo"],{type})))).type).toBe("image/jpeg");});
 it("rejects oversized output",async()=>{await expect(encodeAvatar(canvas(type=>new Blob([new Uint8Array(70000)],{type})))).rejects.toThrow();});
});
