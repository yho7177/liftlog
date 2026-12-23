import type { ReactNode } from 'react'
import { Button } from './Button'

interface DialogProps {
  title: string
  onClose: () => void
  children: ReactNode
}

/** 모바일은 하단 시트, 데스크톱은 가운데 다이얼로그. 바깥을 누르면 닫힌다. */
export function Dialog({ title, onClose, children }: DialogProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 md:items-center" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="flex max-h-[85dvh] w-full max-w-lg flex-col rounded-t-2xl bg-white p-4 md:rounded-2xl dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold">{title}</h2>
          <Button variant="ghost" onClick={onClose} aria-label="닫기">
            ✕
          </Button>
        </div>
        {children}
      </div>
    </div>
  )
}
