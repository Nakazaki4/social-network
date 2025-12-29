import { GroupService } from "@/features/group_page/group_page.services";
import GroupsPageClient from "@/features/group_card/groups_page.client";

export default async function GroupsPage() {
  const group = GroupService.getGroups(10)
  const [initialMyGroups, initialDiscoverGroups] = await Promise.all([
    GroupService.getMyGroups(10, 0),
    GroupService.getOthersGroups(10, 0)
   
  ]);
  return (
    
    <GroupsPageClient 
      initialMyGroups={initialMyGroups}
      initialDiscoverGroups={initialDiscoverGroups}
    />
  );
}