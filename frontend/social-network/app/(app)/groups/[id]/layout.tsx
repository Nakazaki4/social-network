import { ReactNode } from "react";
import { GroupService } from "@/features/group_page/group_page.services";
import GroupPageServer from '@/features/group_page/group_page.server'
import TabbedNavigation from '@/features/group_page/Tabbed_Navigation.client'
import styles from '@/features/group_page/styles.module.css'

export default async function GroupLayout({ children, params }: { children: ReactNode, params: Promise<{ id: string }> }) {
    const { id } = await params;
    const groupId = Number(id)
    try {
        const group = await GroupService.getGroup(groupId);
        const IsMembers = await GroupService.checkIsMember(groupId)
        if (IsMembers) {
            return (
                <div className={styles.group_card}>
                    <GroupPageServer group={group} />
                    <div className={styles.feedContainer}>
                        <TabbedNavigation id={id} eventCount={group.events.length} memberscount={group.memberCount} />
                        {children}
                    </div>
                </div>
            );

        } else {
            return (
                <div className={styles.group_card}>
                    <GroupPageServer group={group} />

                </div>
            );
        }

    } catch {
        return <p> ikhan </p>
    }

}
