import {useQuery,useQueryClient} from "@tanstack/react-query";
import {api,configured,defaultAvatars,getEditorialProfiles,type EditorialAuthor,type EditorialProfile} from "@/lib/cafe";
const key=["cafe-editorial-profiles"];
export function useEditorialProfiles(){
 const query=useQuery({queryKey:key,queryFn:getEditorialProfiles,enabled:configured,staleTime:300000,retry:1});
 const client=useQueryClient();
 const avatars={...defaultAvatars};
 for(const profile of query.data??[]){if((profile.author==="manual"||profile.author==="automatic")&&/^data:image\/webp;base64,[A-Za-z0-9+/]+={0,2}$/.test(profile.avatar))avatars[profile.author]=profile.avatar;}
 async function saveAvatar(author:EditorialAuthor,avatar:string){await api("admin-avatar",{author,avatar});client.setQueryData<EditorialProfile[]>(key,old=>[...(old??[]).filter(p=>p.author!==author),{author,avatar}]);void client.invalidateQueries({queryKey:key});}
 return {avatars,saveAvatar};
}
