'use client'
import { useState, useEffect } from 'react'
import type { NotificationProps } from './shared-types'
import styles from './styles.module.css'
import { timeAgo } from '@/libs/helpers'

export function CustomNotification({ notification, onMarkAsRead }: NotificationProps) {
  const [isRead, setIsRead] = useState(notification.isRead == 1)

  // Sync local isRead state with prop changes (e.g., when markAllAsRead is called)
  useEffect(() => {
    setIsRead(notification.isRead == 1)
  }, [notification.isRead])

  const handleClick = () => {
    if (!isRead && onMarkAsRead) {
      setIsRead(true)
      onMarkAsRead(notification.notificationId)
    }
  }

  return (
    <div className={styles.notifContainer} onClick={handleClick}>
      <div className={styles.contentSection}>
        <div className={styles.contentContainer}>
          <p>
            <span>{notification.content}</span>
          </p>
          {!isRead && <div className={styles.unreadDot} />}
        </div>

        <p className={styles.timeAgo}>{timeAgo(notification.createdAt)}</p>
      </div>
    </div>
  )
}
