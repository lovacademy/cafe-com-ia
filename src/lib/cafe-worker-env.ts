type Bindings=Record<string,unknown>;
const object=(v:unknown):Bindings=>v&&typeof v==="object"?v as Bindings:{};
/** Nitro wraps the native Cloudflare request. Never depend on process.env for resource bindings. */
export async function resolveWorkerEnv(request:Request,direct:unknown):Promise<Bindings>{
 const req=request as Request&{runtime?:{cloudflare?:{env?:unknown}};context?:{cloudflare?:{env?:unknown}}};
 const first=object(direct),nested=object(req.runtime?.cloudflare?.env??req.context?.cloudflare?.env);
 let native:Bindings={};
 try{
  // Cloudflare's built-in module supplies the actual Worker bindings even when the framework wraps fetch().
  const cf=await import("cloudflare:workers");native=object(cf.env);
 }catch{/* local non-Worker development */}
 const result={...first,...nested,...native};
 for(const key of ["CAFE_MEDIA","AI","CAFE_MEDIA_PUBLIC_URL"]){
  const value=native[key]??nested[key]??first[key];if(value!==undefined)result[key]=value;
 }
 return result;
}
