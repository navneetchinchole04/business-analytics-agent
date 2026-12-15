
import { Bell, CircleUserRound } from 'lucide-react'

function Header() {
  return (
    <header className="min-h-20 bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between gap-3">
      <div className="min-w-0">
        <h2 className="text-lg sm:text-xl font-semibold text-slate-800">
          Business Overview
        </h2>

        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Monitor your business performance and insights
        </p>
      </div>

      <div className="flex items-center gap-3 sm:gap-5 shrink-0">
        <div className="hidden sm:flex items-center gap-2 text-sm text-green-600">
          <span className="w-2 h-2 rounded-full bg-green-500" />
          Backend Connected
        </div>

        <button
          aria-label="Notifications"
          className="text-slate-500 hover:text-slate-800"
        >
          <Bell size={20} />
        </button>

        <div className="flex items-center gap-2 text-slate-700">
          <CircleUserRound size={23} />
          <span className="hidden sm:inline text-sm font-medium">
            Admin
          </span>
        </div>
      </div>
    </header>
  )
}

export default Header