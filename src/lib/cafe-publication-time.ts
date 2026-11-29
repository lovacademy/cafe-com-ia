const HOUR=60*60*1000;
const DAY=24*HOUR;
export function relativePublicationLabel(publishedAt:string|null,now=Date.now()):string{
 if(!publishedAt)return "";
 const timestamp=Date.parse(publishedAt);
 if(!Number.isFinite(timestamp)||!Number.isFinite(now)||timestamp>now)return "";
 const elapsed=now-timestamp;
 if(elapsed<HOUR)return "Há menos de 1 hora";
 const units:[number,string,string][]=[[365*DAY,"ano","anos"],[30*DAY,"mês","meses"],[DAY,"dia","dias"],[HOUR,"hora","horas"]];
 for(const [duration,singular,plural] of units){
  if(elapsed>=duration){const count=Math.floor(elapsed/duration);return "Há "+count+" "+(count===1?singular:plural);}
 }
 return "";
}
