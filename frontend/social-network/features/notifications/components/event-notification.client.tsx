'use client'
import { useEffect, useState } from 'react'
import type { EventType } from '../types'
import type { NotificationProps } from './shared-types'
import styles from './styles.module.css'
import AvatarHolder from '@/components/ui/avatar_holder/avatarholder.client'
import { http } from '@/libs/apiFetch'
import { timeAgo } from '@/libs/helpers'
import { useRouter } from 'next/navigation'

export function EventNotification({ notification, onMarkAsRead }: NotificationProps) {
  const [event, setEvent] = useState<EventType>(null)
  const [isRead, setIsRead] = useState(notification.isRead == 1)
  const [groupId, setGroupId] = useState(0)
  const router = useRouter()

  // Sync local isRead state with prop changes (e.g., when markAllAsRead is called)
  useEffect(() => {
    setIsRead(notification.isRead == 1)
  }, [notification.isRead])

  const getReferenceEvent = async () => {
    if (!notification.referenceId) {
      return
    }

    try {
      const groupIdResponse = await http.get<{ group_id: number }>(`/api/v1/events/${notification.referenceId}/group`)
      if (!groupIdResponse) return

      const eventResponse = await http.get<EventType>(`/api/v1/groups/${groupIdResponse.group_id}/events/${notification.referenceId}`)
      if (eventResponse) {
        setEvent(eventResponse)
        setGroupId(groupIdResponse.group_id)
      }
    } catch {
    }
  }

  useEffect(() => {
    getReferenceEvent()
  }, [notification.notificationId])

  const handleClick = () => {
    if (!isRead && onMarkAsRead) {
      setIsRead(true)
      onMarkAsRead(notification.notificationId)
    }

    if (event) {
      router.push(`/groups/${groupId}/posts`)
    }
  }

  return (
    <div className={isRead ? styles.readNotif : styles.notifContainer} onClick={handleClick}>
      <div className={styles.avatar}>
        <AvatarHolder avatarId={notification.actorAvatarId} />
      </div>

      <div className={styles.contentSection}>
        <div className={styles.contentContainer}>
          <p>
            <strong>{notification.actorName || 'Someone'}</strong> created an event: <strong>{event?.title || 'Loading...'}</strong>
          </p>
          {!isRead && <div className={styles.unreadDot} />}
        </div>

        <p className={styles.timeAgo}>{timeAgo(notification.createdAt)}</p>
      </div>
    </div>
  )
}
