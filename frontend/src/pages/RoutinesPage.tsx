import { Link } from 'react-router'
import { RoutineListItem } from '@/features/routine/RoutineListItem'
import { useDeleteRoutine, useRoutines } from '@/features/routine/useRoutines'
import { useStartRoutine } from '@/features/routine/useStartRoutine'
import { useMe } from '@/features/user/useMe'

export function RoutinesPage() {
  const { data: routines = [], isPending, isError, error } = useRoutines()
  const me = useMe()
  const remove = useDeleteRoutine()
  const start = useStartRoutine()

  return (
    <section className="mx-auto max-w-2xl">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">루틴</h1>
        <Link to="/routines/new" className="text-sm font-medium text-indigo-600 hover:underline">
          + 새 루틴
        </Link>
      </div>

      {isPending && <p className="text-slate-500">불러오는 중…</p>}
      {isError && <p className="text-rose-600">{error.message}</p>}
      {remove.isError && (
        <p role="alert" className="mb-3 text-sm text-rose-600">
          삭제하지 못했습니다. 다시 시도해 주세요.
        </p>
      )}
      {!isPending && !isError && routines.length === 0 && (
        <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-slate-500 dark:border-slate-700">
          자주 하는 운동 묶음을 저장해 두면 한 번에 불러와 기록할 수 있습니다.
        </div>
      )}

      <ul className="flex flex-col gap-2">
        {routines.map((routine) => (
          <RoutineListItem
            key={routine.id}
            routine={routine}
            // 무게 단위를 알아야 kg 값을 올바르게 변환할 수 있다
            startDisabled={me.isPending}
            onStart={start}
            onDelete={remove.mutate}
          />
        ))}
      </ul>
    </section>
  )
}
