import {describe,it,expect} from "vitest";import {jpegDimensions} from "./cafe-media";
const fixture=Uint8Array.from([255,216,255,192,0,17,8,0,200,0,200,3,1,17,0,2,17,0,3,17,0,255,218,0,12,3,1,0,2,0,3,0,0,63,0,1,255,217]);
describe("JPEG avatar header",()=>{it("reads 200x200 frame",()=>expect(jpegDimensions(fixture)).toEqual({width:200,height:200}));it("rejects missing end marker",()=>expect(jpegDimensions(fixture.slice(0,-2))).toBeNull());it("rejects mislabeled bytes",()=>expect(jpegDimensions(new Uint8Array(50))).toBeNull());});
