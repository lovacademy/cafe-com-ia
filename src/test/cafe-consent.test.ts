import {describe,it,expect} from "vitest";
import {parseCookieChoice} from "@/lib/cafe-consent";
describe("Cookie choice",()=>{it("defaults to no analytics",()=>expect(parseCookieChoice("cafe_session=abc")).toBeNull());it("accepts explicit consent",()=>expect(parseCookieChoice("a=b; cafe_cookie_choice=v1-analytics")).toBe("analytics"));it("recognizes rejection",()=>expect(parseCookieChoice("cafe_cookie_choice=v1-essential")).toBe("essential"));it("rejects unknown versions",()=>expect(parseCookieChoice("cafe_cookie_choice=v2-analytics")).toBeNull());});
