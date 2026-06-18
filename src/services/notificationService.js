import { apiClient } from './apiClient'

const unwrapList = response => Array.isArray(response)
  ? response
  : response?.content ?? response?.data ?? response?.notifications ?? response?.items ?? []

export function normalizeNotification(raw = {}) {
  return {
    ...raw,
    id: String(raw.id ?? raw.notificationId ?? ''),
    type: raw.type === 'LOW_STOCK' ? 'stock' : String(raw.type ?? 'stock').toLowerCase(),
    title: raw.title ?? 'Notificacion',
    message: raw.message ?? '',
    read: raw.read ?? raw.leida ?? false,
    date: String(raw.createdAt ?? raw.date ?? new Date().toISOString()).slice(0, 10),
  }
}

export const notificationService = {
  async listNotifications() {
    const response = await apiClient.request('/api/notifications')
    return unwrapList(response).map(normalizeNotification)
  },

  async markAsRead(id) {
    const response = await apiClient.request(`/api/notifications/${id}/read`, {
      method: 'PATCH',
    })
    return normalizeNotification(response?.data ?? response)
  },
}
