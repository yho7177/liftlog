import { useInfiniteQuery } from '@tanstack/react-query'
import { useEffect } from 'react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/Button'
import { useUnit } from '@/features/user/useMe'
import { WorkoutListItem } from '@/features/workout/WorkoutListItem'
import { useDeleteWorkout } from '@/features/workout/useWorkoutMutations'
import { useInView } from '@/hooks/useInView'
import { workoutApi } from '@/lib/api/endpoints'
import { queryKeys } from '@/lib/api/queryKeys'

const PAGE_SIZE = 20

export function WorkoutsPage() {
  const unit = useUnit()
  const remove = useDeleteWorkout()
  const { ref, inView } = useInView<HTMLDivElement>()

  const { data, isPending, isError, error, hasNextPage, fetchNextPage, isFetchingNextPage } = useInfiniteQuery({
    queryKey: queryKeys.workouts.list(),
    queryFn: ({ pageParam }) => workoutApi.list({ cursor: pageParam, size: PAGE_SIZE }),
    initialPageParam: null as number | null,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
  })

  useEffect(() => {
    if (inView && hasNextPage && !isFetchingNextPage) void fetchNextPage()
  }, [inView, hasNextPage, isFetchingNextPage, fetchNextPage])

  const workouts = data?.pages.flatMap((page) => page.items) ?? []

  return (
    <section className="mx-auto max-w-2xl">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">기록 목록</h1>
        <Link to="/workouts/new" className="text-sm font-medium text-indigo-600 hover:underline">
          + 새 기록
        </Link>
      </div>

      {isPending && <p className="text-slate-500">불러오는 중…</p>}
      {isError && <p className="text-rose-600">{error.message}</p>}
      {remove.isError && (
        <p role="alert" className="mb-3 text-sm text-rose-600">
          삭제하지 못했습니다. 다시 시도해 주세요.
        </p>
      )}
      {!isPending && workouts.length === 0 && (
        <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-slate-500 dark:border-slate-700">
          아직 기록이 없습니다. 첫 운동을 기록해 보세요.
        </div>
      )}

      <ul className="flex flex-col gap-2">
        {workouts.map((workout) => (
          <WorkoutListItem key={workout.id} workout={workout} unit={unit} onDelete={remove.mutate} />
        ))}
      </ul>

      <div ref={ref} className="py-4 text-center">
        {hasNextPage && (
          <Button variant="ghost" loading={isFetchingNextPage} onClick={() => fetchNextPage()}>
            더 보기
          </Button>
        )}
      </div>
    </section>
  )
}
