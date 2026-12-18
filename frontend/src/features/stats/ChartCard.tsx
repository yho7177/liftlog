import type { ReactNode } from 'react'
import { Card } from '@/components/ui/Card'

interface ChartCardProps {
  title: string
  description?: string
  action?: ReactNode
  status: 'pending' | 'error' | 'success'
  empty?: boolean
  emptyMessage?: string
  children: ReactNode
  className?: string
}

/** 차트 카드 공통 틀: 제목, 우측 컨트롤, 로딩·오류·빈 상태 */
export function ChartCard({
  title,
  description,
  action,
  status,
  empty,
  emptyMessage = '이 기간에는 기록이 없습니다.',
  children,
  className,
}: ChartCardProps) {
  return (
    <Card className={className} aria-label={title}>
      <header className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="font-semibold">{title}</h2>
          {description && <p className="text-xs text-slate-500 dark:text-slate-400">{description}</p>}
        </div>
        {action}
      </header>
      {status === 'pending' && <div className="h-48 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800" />}
      {status === 'error' && <p className="text-sm text-rose-600">데이터를 불러오지 못했습니다.</p>}
      {status === 'success' &&
        (empty ? (
          <p className="flex h-48 items-center justify-center text-sm text-slate-500">{emptyMessage}</p>
        ) : (
          children
        ))}
    </Card>
  )
}

/** 차트와 같은 데이터를 표로 제공한다 (스크린 리더, 정확한 수치 확인용). */
export function DataTable({ caption, headers, rows }: { caption: string; headers: string[]; rows: string[][] }) {
  return (
    <details className="mt-2 text-sm">
      <summary className="cursor-pointer text-xs text-slate-500 dark:text-slate-400">표로 보기</summary>
      <table className="mt-2 w-full text-left">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-slate-200 text-xs text-slate-500 dark:border-slate-800">
            {headers.map((header) => (
              <th key={header} scope="col" className="py-1 font-medium">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row[0]} className="border-b border-slate-100 last:border-0 dark:border-slate-800">
              {row.map((cell, index) => (
                <td key={index} className="py-1 tabular-nums">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  )
}

export function TooltipBox({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs shadow-md dark:border-slate-700 dark:bg-slate-900">
      <p className="mb-0.5 text-slate-500 dark:text-slate-400">{title}</p>
      <div className="font-semibold tabular-nums">{children}</div>
    </div>
  )
}
