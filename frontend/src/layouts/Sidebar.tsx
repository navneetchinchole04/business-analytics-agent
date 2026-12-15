
import {
  LayoutDashboard,
  Users,
  Package,
  ChartColumn,
  Boxes,
  ShieldCheck,
  Bot,
} from 'lucide-react'

import { NavLink } from 'react-router-dom'

const navigation = [
  { label: 'Dashboard', path: '/', icon: LayoutDashboard },
  { label: 'Customers', path: '/customers', icon: Users },
  { label: 'Products', path: '/products', icon: Package },
  { label: 'Sales Analytics', path: '/sales', icon: ChartColumn },
  { label: 'Inventory', path: '/inventory', icon: Boxes },
  { label: 'Data Quality', path: '/data-quality', icon: ShieldCheck },
  { label: 'AI Assistant', path: '/ai-assistant', icon: Bot },
]

function Sidebar() {
  return (
    <aside className="w-16 sm:w-20 lg:w-64 min-h-screen shrink-0 bg-slate-950 text-white p-2 sm:p-3 lg:p-5">
      <div className="mb-8 lg:mb-10">
        <h1 className="hidden lg:block text-xl font-bold">
          Business Analytics
        </h1>

        <p className="hidden lg:block text-xs text-slate-400 mt-1">
          AI Decision Support
        </p>

        <div className="lg:hidden flex justify-center">
          <ChartColumn size={25} />
        </div>
      </div>

      <nav className="space-y-2">
        {navigation.map((item) => {
          const Icon = item.icon

          return (
            <NavLink
              key={item.label}
              to={item.path}
              end={item.path === '/'}
              title={item.label}
              className={({ isActive }) =>
                `flex items-center justify-center lg:justify-start gap-3 px-2 lg:px-4 py-3 rounded-lg text-sm transition ${
                  isActive
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-300 hover:bg-slate-800'
                }`
              }
            >
              <Icon size={19} />
              <span className="hidden lg:inline">
                {item.label}
              </span>
            </NavLink>
          )
        })}
      </nav>

      <div className="hidden lg:block mt-12 border-t border-slate-800 pt-5">
        <p className="text-xs text-slate-500">
          AI Business Analytics Agent
        </p>
        <p className="text-xs text-slate-500 mt-1">
          Powered by FastAPI & Ollama
        </p>
      </div>
    </aside>
  )
}

export default Sidebar