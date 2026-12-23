import { useRegisterSW } from 'virtual:pwa-register/react'
import { Button } from '@/components/ui/Button'

/** 새 버전 안내. 기록 작성 중 화면이 바뀌지 않도록 사용자가 누를 때만 갱신한다. */
export function UpdatePrompt() {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW()

  if (!needRefresh) return null
  return (
    <div
      role="status"
      className="fixed inset-x-4 top-4 z-50 mx-auto flex max-w-md items-center gap-2 rounded-xl border border-slate-200 bg-white p-3 shadow-lg dark:border-slate-700 dark:bg-slate-900"
    >
      <p className="mr-auto text-sm">새 버전이 있습니다.</p>
      <Button variant="ghost" className="px-3 py-1.5" onClick={() => setNeedRefresh(false)}>
        나중에
      </Button>
      <Button className="px-3 py-1.5" onClick={() => void updateServiceWorker()}>
        새로고침
      </Button>
    </div>
  )
}
