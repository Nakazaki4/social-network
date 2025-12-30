import { http } from '@/libs/apiFetch'
import type { NotificationsResponse, UnreadCountResponse } from './types'

export const notificationsService = {
  async getNotifications(
    limit: number = 20,
    lastId?: number
  ): Promise<NotificationsResponse> {

    try {
      const url = lastId
        ? `/api/v1/notifications?limit=${limit}&last_id=${lastId}`
        : `/api/v1/notifications?limit=${limit}`

      const response = await http.get<NotificationsResponse>(url)

      return response || { limit, notifications: [] }
    } catch {
      return { limit, notifications: [] }
    }
  },

  async getUnreadCount(): Promise<number> {
    try {
      const response = await http.get<UnreadCountResponse>(
        '/api/v1/notifications/unread-count'
      )
      return response?.unreadCount || 0
    } catch {
      return 0
    }
  },

  async markAsRead(notificationId: number): Promise<boolean> {
    try {
      const res = await http.post(`/api/v1/notifications/${notificationId}/mark-read`)
      return res ? true : false
    } catch {
      return false
    }
  },

  async markAllAsRead(): Promise<boolean> {
    try {
      const res = await http.post('/api/v1/notifications/mark-all-read')
      return res ? true : false
    } catch {
      return false
    }
  },
}
