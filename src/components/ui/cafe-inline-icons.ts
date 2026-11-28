// Preserve original SVGs, with isolated inline resources and no per-icon requests.
const sources=import.meta.glob("../../assets/cafe/**/*.svg",{query:"?raw",import:"default",eager:true}) as Record<string,string>;
export const inlineIcons:Record<string,string>=Object.fromEntries(Object.entries(sources).map(([path,svg])=>[path.replace("../../assets/cafe/",""),"data:image/svg+xml,"+encodeURIComponent(svg)]));
