import {describe,it,expect} from "vitest";
import {illustratedEditionItem,editionImage} from "@/lib/cafe-edition-images";
const item={slug:"claude-teste",title:"Teste",summary:"Resumo"};
describe("Original article covers",()=>{
 it("never substitutes missing or generic artwork",()=>{expect(editionImage(item).image_url).toBeNull();for(const image_url of ["/news/dose-claude.png","https://cafecomia.cc/news/dose-claude.png","javascript:alert(1)","http://example.com/a.png","https://example.com/a.svg","//other.example/a.png"])expect(editionImage({...item,image_url}).image_url).toBeNull();});
 it("preserves exact HTTPS cover URL and alt",()=>{for(const image_url of ["https://assets.cafecomia.cc/covers/real.webp","https://raw.githubusercontent.com/lovacademy/cafe-com-ia/main/public/covers/editorial/real.webp","https://assets.cafecomia.cc/covers/real.avif","https://images.unsplash.com/photo-123?w=1200&auto=format","https://example.com/photo.png"]){const original={...item,image_url,image_alt:"Capa original"};expect(editionImage(original)).toEqual({image_url,image_alt:"Capa original"});expect(illustratedEditionItem(original).image_url).toBe(image_url);}});
});
