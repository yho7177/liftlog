import { NavLink, Outlet } from 'react-router'
import { Toaster } from '@/features/toast/Toaster'
import { Footer } from './Footer'
import { navItems } from './navItems'

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-lg px-2 py-2 text-sm md:px-3 font-medium transition-colors ${
    isActive
      ? 'bg-indigo-600 text-white'
      : 'text-slate-600 hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-slate-800'
  }`

export function AppLayout() {
  return (
    <div className="min-h-dvh md:flex">
      {/* 데스크톱: 왼쪽 사이드바 */}
      <aside className="hidden w-56 shrink-0 border-r border-slate-200 p-4 md:block dark:border-slate-800">
        <p className="mb-6 px-3 text-lg font-bold">HealthLog</p>
        <nav className="flex flex-col gap-1">
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className={linkClass}>
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <main className="flex-1 p-4 md:p-8">
          <Outlet />
        </main>
        <Footer className="pb-24 md:pb-6" />
      </div>
      <Toaster />

      {/* 모바일: 하단 탭바 */}
      <nav className="fixed inset-x-0 bottom-0 grid grid-cols-5 gap-1 border-t border-slate-200 bg-white p-2 md:hidden dark:border-slate-800 dark:bg-slate-900">
        {navItems.map((item) => (
          <NavLink key={item.to} to={item.to} end={item.end} className={linkClass}>
            <span className="block text-center">{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
