export interface DesktopNotifyOptions {
  title: string
  body: string
  tag?: string
  requireInteraction?: boolean
  onClick?: () => void
}

export async function sendDesktopNotification({
  title,
  body,
  tag = 'daniel-os',
  requireInteraction = true,
  onClick,
}: DesktopNotifyOptions): Promise<boolean> {
  if (typeof window === 'undefined' || !('Notification' in window)) return false
  if (Notification.permission !== 'granted') return false

  const iconUrl = `${import.meta.env.BASE_URL}pwa-192.png`

  // Use Service Worker notification when an active SW controls the page (e.g. Android PWA)
  if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
    try {
      const reg = await navigator.serviceWorker.ready
      await reg.showNotification(title, {
        body,
        icon: iconUrl,
        badge: iconUrl,
        tag,
        requireInteraction,
      })
      return true
    } catch {
      // Fall through to standard Notification constructor
    }
  }

  try {
    const notification = new Notification(title, {
      body,
      icon: iconUrl,
      tag,
      requireInteraction,
    })
    notification.onclick = () => {
      window.focus()
      onClick?.()
      notification.close()
    }
    return true
  } catch {
    return false
  }
}

