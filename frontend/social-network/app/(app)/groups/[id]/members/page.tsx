import { GroupService } from "@/features/group_page/group_page.services"
import GroupMembersCard from "@/features/group_page/group_member.server"
import styles from "@/features/group_page/styles.module.css"



export default async function PostPage({ params }){
    const { id } = await params;
    const groupId = Number(id)
    const groups = await GroupService.getGroupMembers(groupId, 10, 0)
    return (
        <div className={styles.contentWrapper}>
           <GroupMembersCard groups={groups}/>
        </div>
    );
}

