import { useEffect, useState } from 'react'

const SLOW_HINT_DELAY_MS = 5_000

export function FullPageSpinner() {
  // 무료 서버는 유휴 시 중지되므로 첫 요청이 길어질 수 있다
  const [slow, setSlow] = useState(false)
  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), SLOW_HINT_DELAY_MS)
    return () => clearTimeout(timer)
  }, [])

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4" role="status" aria-label="불러오는 중">
      <span className="size-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
      {slow && (
        <p className="text-sm text-slate-500 dark:text-slate-400">서버를 깨우는 중입니다. 최대 1분 정도 걸릴 수 있습니다.</p>
      )}
    </div>
  )
}
