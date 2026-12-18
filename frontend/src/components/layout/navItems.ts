export const navItems = [
  { to: '/', label: '대시보드', end: true },
  { to: '/workouts/new', label: '기록하기', end: false },
  { to: '/workouts', label: '기록 목록', end: true },
  { to: '/settings', label: '설정', end: false },
] as const
