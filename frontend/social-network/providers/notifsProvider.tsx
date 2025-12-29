'use client'
import { Notification, notificationsService } from "@/features/notifications"
import { createContext, useCallback, useContext, useEffect, useState } from "react"
import { useAuth } from "./authProvider"
import { useUserStats } from "./userStatsContext"
import { chatService } from "@/features/chat"

type NotificationContextType = {
    notifications: Notification[]
    loading: boolean
    hasMore: boolean
    unreadCount: number
    loadNotifications: () => Promise<void>
    loadMore: () => Promise<void>
    markAsRead: (notificationId: number) => Promise<void>
    markAllAsRead: () => Promise<void>
}

export const NotificationContext = createContext<NotificationContextType | null>(null)

const MAX_CACHE_SIZE = 21

export function NotificationProvider({ children }) {
    const { user } = useAuth()
    const [unreadCount, setUnreadCount] = useState(0)
    const [notifications, setNotifications] = useState<Notification[]>([])
    const [loading, setLoading] = useState(false)
    const [hasMore, setHasMore] = useState(true)
    const { dispatch: userStatsDispatch } = useUserStats()

    useEffect(() => {
        const onUnMount = chatService.addListener((data) => {
            if (data.type == 'notification') {
                // console.log(data.payload.notification)
                if (data.payload.notification.status === "active") {
                    setNotifications(prev => {
                        if (!prev) return [data.payload.notification]

                        const filtered = prev.filter(n => n.notificationId !== data.payload.notification.notificationId)
                        const combined = [data.payload.notification, ...filtered]

                        return combined.length > MAX_CACHE_SIZE
                            ? combined.slice(0, MAX_CACHE_SIZE)
                            : combined
                    })
                }
                if (data.payload.notification.status === "suspended") {
                    setNotifications(prev => prev?.filter(n => n.notificationId !== data.payload.notification.notificationId) || [])
                }
            }
        })
        return onUnMount
    }, [])

    useEffect(() => {
        setUnreadCount(notifications?.filter(n => n.isRead === 0).length || 0);
    }, [notifications])

    const loadNotifications = useCallback(async () => {
        setLoading(true)
        try {
            const notificationsResponse = await notificationsService.getNotifications(20)

            const activeNotifications = notificationsResponse?.notifications?.filter(
                (notif) => notif.status === 'active'
            )

            setNotifications(activeNotifications)
            setHasMore(notificationsResponse?.notifications?.length == 20)

            const unreadCount = activeNotifications?.filter(n => n.isRead === 0).length || 0
            userStatsDispatch({ type: 'SET_STATS', payload: { unreadNotifications: unreadCount } })
        } catch (error) {
            console.error('Failed to load notifications:', error)
        } finally {
            setLoading(false)
        }
    }, [userStatsDispatch])

    useEffect(() => {
        if (user) {
            loadNotifications()
        } else {
            setNotifications([])
            setHasMore(true)
        }
    }, [user, loadNotifications])

    const loadMore = useCallback(async () => {
        if (loading || !hasMore) return

        setLoading(true)
        try {
            const lastId = notifications.length > 0
                ? notifications[notifications.length - 1].notificationId
                : undefined

            const response = await notificationsService.getNotifications(20, lastId)

            if (response?.notifications?.length > 0) {
                const activeNotifications = response.notifications.filter(
                    (notif) => notif.status === 'active'
                )
                setNotifications((prev) => {
                    const combined = [...prev, ...activeNotifications]
                    return combined.length > MAX_CACHE_SIZE ? combined.slice(0, MAX_CACHE_SIZE) : combined
                })
                setHasMore(response.notifications.length == 20)
            } else {
                setHasMore(false)
            }
        } catch (error) {
            console.error('Failed to load more notifications:', error)
        } finally {
            setLoading(false)
        }
    }, [loading, hasMore, notifications])

    const markAsRead = useCallback(async (notificationId: number) => {
        const previousNotifications = [...notifications]
        const notification = notifications.find(n => n.notificationId === notificationId)

        if (notification?.isRead === 0) {
            setNotifications((prev) =>
                prev.map((notif) =>
                    notif.notificationId === notificationId
                        ? { ...notif, isRead: 1 }
                        : notif
                )
            )
            userStatsDispatch({ type: 'READ_NOTIFICATION' })

            const success = await notificationsService.markAsRead(notificationId)

            if (!success) {
                setNotifications(previousNotifications)
                userStatsDispatch({ type: 'NEW_NOTIFICATION' })
                console.error('Failed to mark notification as read, reverting changes')
            }
        }
    }, [notifications, userStatsDispatch])

    const markAllAsRead = useCallback(async () => {
        const previousNotifications = [...notifications]
        const unreadCount = notifications.filter(n => n.isRead === 0).length

        setNotifications((prev) => prev.map((notif) => ({ ...notif, isRead: 1 })))
        userStatsDispatch({ type: 'READ_ALL_NOTIFICATIONS' })

        const success = await notificationsService.markAllAsRead()

        // Revert on failure
        if (!success) {
            setNotifications(previousNotifications)
            for (let i = 0; i < unreadCount; i++) {
                userStatsDispatch({ type: 'NEW_NOTIFICATION' })
            }
        }
    }, [notifications, userStatsDispatch])

    const value: NotificationContextType = {
        notifications,
        loading,
        hasMore,
        unreadCount,
        loadNotifications,
        loadMore,
        markAsRead,
        markAllAsRead,
    }

    return (
        <NotificationContext.Provider value={value}>
            {children}
        </NotificationContext.Provider>
    )
}

export function useNotifications() {
    const context = useContext(NotificationContext)

    if (!context) {
        throw new Error('useNotifications must be used within a NotificationProvider')
    }

    return context
}