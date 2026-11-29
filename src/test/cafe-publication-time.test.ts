import {describe,it,expect} from "vitest";
import {relativePublicationLabel} from "@/lib/cafe-publication-time";
const now=Date.parse("2026-11-29T12:00:00Z");
const hour=3600000,day=24*hour;
const ago=(ms:number)=>relativePublicationLabel(new Date(now-ms).toISOString(),now);
describe("relative article publication time",()=>{
 it("uses hours below 24h",()=>{expect(ago(0)).toBe("Há menos de 1 hora");expect(ago(hour)).toBe("Há 1 hora");expect(ago(24*hour-1)).toBe("Há 23 horas");});
 it("uses days, months and years at the configured thresholds",()=>{expect(ago(day)).toBe("Há 1 dia");expect(ago(29*day)).toBe("Há 29 dias");expect(ago(30*day)).toBe("Há 1 mês");expect(ago(60*day)).toBe("Há 2 meses");expect(ago(365*day)).toBe("Há 1 ano");expect(ago(730*day)).toBe("Há 2 anos");});
 it("does not fabricate missing, invalid or future dates",()=>{expect(relativePublicationLabel(null,now)).toBe("");expect(relativePublicationLabel("invalid",now)).toBe("");expect(ago(-hour)).toBe("");});
});
