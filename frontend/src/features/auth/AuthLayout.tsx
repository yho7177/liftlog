import type { ReactNode } from 'react'
import { Footer } from '@/components/layout/Footer'
import { Card } from '@/components/ui/Card'

export function AuthLayout({ title, children, footer }: { title: string; children: ReactNode; footer: ReactNode }) {
  return (
    <div className="flex min-h-dvh items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <p className="mb-6 text-center text-2xl font-bold text-indigo-600">HealthLog</p>
        <Card className="p-6">
          <h1 className="mb-6 text-xl font-bold">{title}</h1>
          {children}
        </Card>
        <p className="mt-4 text-center text-sm text-slate-500">{footer}</p>
        <Footer />
      </div>
    </div>
  )
}
