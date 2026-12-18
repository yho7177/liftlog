import { cn } from '@/lib/cn'

const YEAR = new Date().getFullYear()

export function Footer({ className }: { className?: string }) {
  return (
    <footer className={cn('py-6 text-center text-xs text-slate-400 dark:text-slate-500', className)}>
      © {YEAR} HealthLog · React · Spring Boot
    </footer>
  )
}
