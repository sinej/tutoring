import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '@/store/auth'

const navItems = [
  { to: '/', label: '대시보드', end: true },
  { to: '/students', label: '학생 관리' },
  { to: '/problems', label: '문제은행' },
  { to: '/worksheets', label: '학습지' },
]

export default function AppLayout() {
  const { teacher, logout } = useAuth()

  return (
    <div className="flex min-h-screen">
      <aside className="flex w-56 shrink-0 flex-col border-r border-gray-200 bg-white">
        <div className="px-5 py-6">
          <h1 className="text-xl font-bold text-indigo-600">Tutoring</h1>
        </div>
        <nav className="flex flex-col gap-1 px-3">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-gray-600 hover:bg-gray-100'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto border-t border-gray-100 px-5 py-4">
          <p className="text-sm font-medium">{teacher?.name} 선생님</p>
          <p className="truncate text-xs text-gray-400">{teacher?.email}</p>
          <button
            onClick={logout}
            className="mt-2 text-xs text-gray-400 hover:text-gray-600"
          >
            로그아웃
          </button>
        </div>
      </aside>
      <main className="flex-1 p-8">
        <Outlet />
      </main>
    </div>
  )
}
