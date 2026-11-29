export const PULL_THRESHOLD=64;
export const PULL_MAX=100;
export function pullDistance(deltaY:number){return Math.min(PULL_MAX,Math.max(0,deltaY)*.45);}
export function isRefreshGesture(dx:number,dy:number){return dy>10&&dy>Math.abs(dx)*1.35;}
export function resetsEditorialFeed(path:string){return /^\/(?:explorar|em-alta|novidades|dicas|atualizacoes|para-depois|topico\/[^/]+)?\/?$/.test(path);}
