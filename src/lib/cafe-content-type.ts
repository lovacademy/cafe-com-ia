export const contentTypes=["tip","update"] as const;
export type ContentType=typeof contentTypes[number];
export function isContentType(value:unknown):value is ContentType{return value==="tip"||value==="update";}
export function contentTypeLabel(value:unknown){return value==="tip"?"Dica":value==="update"?"Atualização":"Não classificada";}
export function typeForMode(mode:string):ContentType|null{return mode==="tips"?"tip":mode==="updates"?"update":null;}
