import {
  BarChart3,
  BookOpen,
  Brain,
  ChevronRight,
  CircleUserRound,
  Flame,
  Hammer,
  Home,
  LockKeyhole,
  LogOut,
  Settings,
  Sparkles,
  Trophy,
} from 'lucide-react'
import { NavLink, Outlet } from 'react-router-dom'
import { HIRAGANA } from '../../data/kana'
import { masteredCount, unlockStatus } from '../../lib/progress'
import type { ActivityId } from '../../types'
import { useApp } from '../../features/profile/AppContext'

const navigation: Array<{
  to: string
  label: string
  icon: typeof Home
  gate?: ActivityId
}> = [
  { to: '/', label: 'Journey', icon: Home },
  { to: '/kana', label: 'Kana practice', icon: Brain },
  { to: '/learn', label: 'Vocabulary', icon: BookOpen, gate: 'learn' },
  { to: '/builder', label: 'Word builder', icon: Hammer, gate: 'builder' },
  { to: '/quiz', label: 'Skill quiz', icon: Trophy, gate: 'quiz' },
  { to: '/progress', label: 'Progress', icon: BarChart3 },
  { to: '/creator', label: 'Creator studio', icon: Sparkles, gate: 'creator' },
  { to: '/settings', label: 'Settings', icon: Settings },
]

function Brand() {
  return (
    <div className="flex items-center gap-3">
      <div className="grid size-11 place-items-center rounded-2xl bg-indigo-600 text-xl font-black text-white shadow-lg shadow-indigo-200">
        日
      </div>
      <div>
        <p className="text-lg font-black tracking-tight text-slate-950">Japalearn</p>
        <p className="text-xs font-semibold text-slate-400">Your Japanese journey</p>
      </div>
    </div>
  )
}

export function Shell() {
  const { profile, selectProfile } = useApp()
  const hira = profile ? masteredCount(profile.kanaStats, HIRAGANA.map((item) => item.char)) : 0

  return (
    <div className="min-h-screen bg-[#f7f7fb] text-slate-800">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-72 border-r border-slate-200 bg-white p-6 lg:flex lg:flex-col">
        <Brand />
        <nav className="mt-10 flex-1 space-y-1">
          {navigation.map(({ to, label, icon: Icon, gate }) => {
            const locked = gate ? !unlockStatus(gate, hira).unlocked : false
            return (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold transition ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-700'
                      : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                  }`
                }
              >
                <Icon size={19} />
                <span className="flex-1">{label}</span>
                {locked && <LockKeyhole size={14} className="text-slate-300" />}
              </NavLink>
            )
          })}
        </nav>
        <div className="rounded-2xl bg-slate-950 p-4 text-white">
          <div className="flex items-center gap-3">
            <CircleUserRound className="text-indigo-300" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold">{profile?.name}</p>
              <p className="text-xs text-slate-400">{profile?.xp ?? 0} total XP</p>
            </div>
            <button title="Switch profile" onClick={() => selectProfile(null)} className="text-slate-400 hover:text-white">
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </aside>

      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-3xl items-center justify-between">
          <Brand />
          <div className="flex items-center gap-3 text-sm font-black">
            <span className="flex items-center gap-1 text-orange-500"><Flame size={18} />{profile?.streak ?? 0}</span>
            <span className="rounded-full bg-indigo-50 px-3 py-1 text-indigo-700">{profile?.xp ?? 0} XP</span>
          </div>
        </div>
      </header>

      <main className="pb-24 lg:ml-72 lg:pb-0">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-8 lg:py-10">
          <Outlet />
        </div>
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-slate-200 bg-white px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 lg:hidden">
        {navigation.slice(0, 5).map(({ to, label, icon: Icon, gate }) => {
          const locked = gate ? !unlockStatus(gate, hira).unlocked : false
          return (
            <NavLink key={to} to={to} className={({ isActive }) => `flex flex-col items-center gap-1 py-1 text-[10px] font-bold ${isActive ? 'text-indigo-600' : 'text-slate-400'}`}>
              <span className="relative"><Icon size={20} />{locked && <LockKeyhole size={10} className="absolute -right-2 -top-1" />}</span>
              {label.split(' ')[0]}
            </NavLink>
          )
        })}
      </nav>
    </div>
  )
}

export function PageHeader({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return (
    <header className="mb-8">
      <p className="mb-2 text-xs font-black uppercase tracking-[0.22em] text-indigo-600">{eyebrow}</p>
      <h1 className="text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">{title}</h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">{description}</p>
    </header>
  )
}

export function LockedPanel({ activity, title }: { activity: ActivityId; title: string }) {
  const { profile } = useApp()
  const current = profile ? masteredCount(profile.kanaStats, HIRAGANA.map((item) => item.char)) : 0
  const gate = unlockStatus(activity, current)
  return (
    <div className="mx-auto max-w-xl rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
      <div className="mx-auto grid size-16 place-items-center rounded-2xl bg-amber-50 text-amber-600"><LockKeyhole size={28} /></div>
      <h2 className="mt-5 text-2xl font-black text-slate-950">{title} is on your path</h2>
      <p className="mt-2 text-slate-500">Master {gate.required} hiragana to unlock it. You have mastered {gate.current}.</p>
      <div className="mt-6 h-3 overflow-hidden rounded-full bg-slate-100">
        <div className="h-full rounded-full bg-amber-400 transition-all" style={{ width: `${Math.min(100, (gate.current / gate.required) * 100)}%` }} />
      </div>
      <NavLink to="/kana" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-black text-white hover:bg-indigo-700">
        Practice kana <ChevronRight size={17} />
      </NavLink>
    </div>
  )
}
