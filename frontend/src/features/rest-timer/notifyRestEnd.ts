import { toast } from '@/features/toast/toastStore'

/** 첫 타이머 시작(사용자 동작) 시점에 알림 권한을 요청한다. 거부해도 진동·토스트로 알린다. */
export function requestNotificationPermission() {
  if (typeof Notification === 'undefined' || Notification.permission !== 'default') return
  void Notification.requestPermission().catch(() => undefined)
}

export function notifyRestEnd() {
  navigator.vibrate?.([200, 100, 200])
  toast({ kind: 'success', title: '휴식 끝', description: '다음 세트를 시작하세요.' })
  if (typeof Notification !== 'undefined' && Notification.permission === 'granted' && document.hidden) {
    new Notification('HealthLog 휴식 끝', { body: '다음 세트를 시작하세요.', tag: 'rest-timer' })
  }
}
