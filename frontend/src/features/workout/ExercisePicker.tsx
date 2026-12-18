import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'
import { cn } from '@/lib/cn'
import { ApiError } from '@/lib/api/client'
import { exerciseApi } from '@/lib/api/endpoints'
import { queryKeys } from '@/lib/api/queryKeys'
import type { BodyPart, Exercise } from '@/lib/api/types'
import { BODY_PART_LABELS, BODY_PARTS } from './bodyParts'

interface ExercisePickerProps {
  onSelect: (exercise: Exercise) => void
  onClose: () => void
}

export function ExercisePicker({ onSelect, onClose }: ExercisePickerProps) {
  const queryClient = useQueryClient()
  const [keyword, setKeyword] = useState('')
  const [bodyPart, setBodyPart] = useState<BodyPart | undefined>()
  const q = useDebouncedValue(keyword.trim())
  const params = { q: q || undefined, bodyPart }

  const { data: exercises = [], isPending } = useQuery({
    queryKey: queryKeys.exercises(params),
    queryFn: () => exerciseApi.search(params),
    staleTime: 5 * 60_000,
  })

  const create = useMutation({
    mutationFn: exerciseApi.create,
    onSuccess: (exercise) => {
      void queryClient.invalidateQueries({ queryKey: ['exercises'] })
      onSelect(exercise)
    },
  })

  const exactMatch = exercises.some((e) => e.name.toLowerCase() === q.toLowerCase())

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 md:items-center" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="종목 선택"
        className="flex max-h-[85dvh] w-full max-w-lg flex-col rounded-t-2xl bg-white p-4 md:rounded-2xl dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold">종목 선택</h2>
          <Button variant="ghost" onClick={onClose} aria-label="닫기">
            ✕
          </Button>
        </div>
        <Input
          autoFocus
          placeholder="종목 이름 검색"
          aria-label="종목 검색"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
        />
        <div className="my-3 flex gap-1.5 overflow-x-auto pb-1">
          <Chip active={!bodyPart} onClick={() => setBodyPart(undefined)}>
            전체
          </Chip>
          {BODY_PARTS.map((part) => (
            <Chip key={part} active={bodyPart === part} onClick={() => setBodyPart(part)}>
              {BODY_PART_LABELS[part]}
            </Chip>
          ))}
        </div>
        <ul className="-mx-1 flex-1 overflow-y-auto">
          {isPending && <li className="p-3 text-sm text-slate-500">불러오는 중…</li>}
          {exercises.map((exercise) => (
            <li key={exercise.id}>
              <button
                type="button"
                onClick={() => onSelect(exercise)}
                className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <span>{exercise.name}</span>
                <span className="text-xs text-slate-500">
                  {BODY_PART_LABELS[exercise.bodyPart]}
                  {exercise.custom && ' · 내 종목'}
                </span>
              </button>
            </li>
          ))}
          {!isPending && exercises.length === 0 && (
            <li className="p-3 text-sm text-slate-500">검색 결과가 없습니다.</li>
          )}
        </ul>
        {q && !exactMatch && (
          <div className="mt-3 border-t border-slate-200 pt-3 dark:border-slate-800">
            <Button
              variant="secondary"
              className="w-full"
              loading={create.isPending}
              disabled={!bodyPart}
              onClick={() => bodyPart && create.mutate({ name: q, bodyPart })}
            >
              {bodyPart ? `'${q}' 내 종목으로 추가` : '부위를 선택하면 내 종목으로 추가할 수 있어요'}
            </Button>
            {create.error && (
              <p role="alert" className="mt-2 text-xs text-rose-600">
                {create.error instanceof ApiError ? create.error.message : '추가하지 못했습니다.'}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

function Chip({ active, children, onClick }: { active: boolean; children: React.ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        'shrink-0 rounded-full px-3 py-1 text-xs font-medium',
        active ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
      )}
    >
      {children}
    </button>
  )
}
