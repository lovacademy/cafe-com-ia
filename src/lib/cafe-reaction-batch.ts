import {api} from "./cafe";
type ReactionState={liked:boolean;saved:boolean};
type Listener={resolve:(value:ReactionState)=>void;reject:(reason:unknown)=>void};
type Batch=Map<string,Listener[]>;
const queues=new Map<string,Batch>();
// Only coalesce reads initiated in the same browser turn for the same reader.
// Nothing is persisted, and results are never shared with another reader.
export function reactionState(reader:string,postId:string):Promise<ReactionState>{
 return new Promise((resolve,reject)=>{
  let queue=queues.get(reader);
  if(!queue){queue=new Map();queues.set(reader,queue);const batch=queue;
   queueMicrotask(()=>{
    if(queues.get(reader)===batch)queues.delete(reader);
    const ids=[...batch.keys()];
    for(let offset=0;offset<ids.length;offset+=40){
     const group=ids.slice(offset,offset+40);
     void api<Record<string,ReactionState>>("reactions-batch",{ids:group}).then(result=>{for(const id of group){for(const listener of batch.get(id)??[])listener.resolve(result[id]??{liked:false,saved:false});}}).catch(error=>{for(const id of group){for(const listener of batch.get(id)??[])listener.reject(error);}});
    }
   });
  }
  const listeners=queue.get(postId)??[];listeners.push({resolve,reject});queue.set(postId,listeners);
 });
}
