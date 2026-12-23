import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/Button'
import { refreshAccessToken } from '@/lib/api/client'

/** 서버에 연결하지 못해 세션을 확인할 수 없는 상태. 연결이 돌아오면 자동으로 다시 시도한다. */
export function ConnectionError() {
  const [retrying, setRetrying] = useState(false)

  const retry = () => {
    setRetrying(true)
    void refreshAccessToken().finally(() => setRetrying(false))
  }

  useEffect(() => {
    const onOnline = () => void refreshAccessToken()
    window.addEventListener('online', onOnline)
    return () => window.removeEventListener('online', onOnline)
  }, [])

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 p-4 text-center">
      <h1 className="text-xl font-bold">서버에 연결할 수 없습니다</h1>
      <p className="text-sm text-slate-500 dark:text-slate-400">
        인터넷 연결을 확인해 주세요. 작성 중이던 기록은 이 기기에 보관되어 있습니다.
      </p>
      <Button loading={retrying} onClick={retry}>
        다시 시도
      </Button>
    </div>
  )
}
