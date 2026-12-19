import { cn } from '@/lib/cn'
import { useToastStore } from './toastStore'

/** 화면 우하단(모바일은 탭바 위) 알림. 스크린 리더에는 polite로 전달. */
export function Toaster() {
  const toasts = useToastStore((state) => state.toasts)
  const dismiss = useToastStore((state) => state.dismiss)

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-4 bottom-20 z-50 flex flex-col items-end gap-2 md:inset-x-auto md:right-6 md:bottom-6"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role="status"
          className={cn(
            'pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl border bg-white p-3 shadow-lg dark:bg-slate-900',
            toast.kind === 'record'
              ? 'border-amber-300 dark:border-amber-500/60'
              : 'border-slate-200 dark:border-slate-700',
          )}
        >
          <span aria-hidden className="text-lg leading-6">
            {toast.kind === 'record' ? '🏆' : '✓'}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold">{toast.title}</p>
            {toast.description && (
              <p className="text-sm text-slate-600 dark:text-slate-300">{toast.description}</p>
            )}
          </div>
          <button
            type="button"
            aria-label="알림 닫기"
            onClick={() => dismiss(toast.id)}
            className="rounded px-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  )
}
