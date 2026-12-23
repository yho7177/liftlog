import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { isIos, isStandalone, useInstallPrompt } from './installPrompt'

/** 앱 설치 안내. 이미 설치된 앱으로 열었거나 설치를 지원하지 않는 브라우저에서는 표시하지 않는다. */
export function InstallCard() {
  const promptEvent = useInstallPrompt((state) => state.promptEvent)
  const setPromptEvent = useInstallPrompt((state) => state.setPromptEvent)

  if (isStandalone() || (!promptEvent && !isIos())) return null

  const install = async () => {
    await promptEvent?.prompt()
    setPromptEvent(null) // 이벤트는 한 번만 사용할 수 있다
  }

  return (
    <Card className="flex items-center justify-between gap-3">
      <div>
        <h2 className="font-semibold">앱 설치</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {promptEvent
            ? '홈 화면에 추가해 앱처럼 실행합니다.'
            : 'Safari 공유 버튼에서 "홈 화면에 추가"를 선택하면 앱처럼 실행할 수 있습니다.'}
        </p>
      </div>
      {promptEvent && (
        <Button className="shrink-0" onClick={() => void install()}>
          설치
        </Button>
      )}
    </Card>
  )
}
