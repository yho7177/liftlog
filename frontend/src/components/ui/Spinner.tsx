export function FullPageSpinner() {
  return (
    <div className="flex min-h-dvh items-center justify-center" role="status" aria-label="불러오는 중">
      <span className="size-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
    </div>
  )
}
