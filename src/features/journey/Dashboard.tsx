import { ArrowRight, BookOpen, Brain, Flame, LockKeyhole, Sparkles, Trophy, Zap } from 'lucide-react'
import { Link } from 'react-router-dom'
import { HIRAGANA, KATAKANA } from '../../data/kana'
import { accuracy, isMastered, masteredCount, unlockStatus } from '../../lib/progress'
import { useApp } from '../profile/AppContext'

const milestones = [
  { activity: 'learn' as const, count: 10, label: 'Vocabulary cards' },
  { activity: 'builder' as const, count: 20, label: 'Word Builder' },
  { activity: 'quiz' as const, count: 30, label: 'Skill Quiz' },
  { activity: 'creator' as const, count: 46, label: 'Full library & Creator' },
]

export function Dashboard() {
  const { profile, state } = useApp()
  if (!profile) return null
  const hira = masteredCount(profile.kanaStats, HIRAGANA.map((item) => item.char))
  const kata = masteredCount(profile.kanaStats, KATAKANA.map((item) => item.char))
  const masteredWords = Object.values(profile.wordStats).filter(isMastered).length
  const attemptedWords = Object.values(profile.wordStats)
  const overallAccuracy = attemptedWords.length
    ? Math.round(attemptedWords.reduce((sum, stat) => sum + accuracy(stat), 0) / attemptedWords.length * 100)
    : 0
  const next = milestones.find((item) => !unlockStatus(item.activity, hira).unlocked)

  return (
    <div>
      <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-bold text-indigo-600">おかえりなさい, {profile.name}</p>
          <h1 className="mt-2 text-4xl font-black tracking-tight text-slate-950">Keep your journey moving.</h1>
          <p className="mt-3 text-slate-500">A little practice today keeps Japanese within reach.</p>
        </div>
        <div className="flex gap-3">
          <div className="rounded-2xl border border-orange-100 bg-orange-50 px-4 py-3">
            <p className="flex items-center gap-2 text-sm font-black text-orange-600"><Flame size={18} /> {profile.streak} day streak</p>
          </div>
          <div className="rounded-2xl border border-indigo-100 bg-indigo-50 px-4 py-3">
            <p className="flex items-center gap-2 text-sm font-black text-indigo-700"><Zap size={18} /> {profile.xp} XP</p>
          </div>
        </div>
      </div>

      <section className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 to-violet-600 p-7 text-white shadow-xl shadow-indigo-100">
          <p className="text-xs font-black uppercase tracking-[0.2em] text-indigo-200">Recommended next</p>
          <div className="mt-5 grid gap-6 sm:grid-cols-[1fr_auto] sm:items-end">
            <div>
              <h2 className="text-3xl font-black">{hira < 10 ? 'Build your kana foundation' : 'Review your active vocabulary'}</h2>
              <p className="mt-3 max-w-lg leading-7 text-indigo-100">
                {hira < 10
                  ? `${10 - hira} more mastered hiragana will open your first vocabulary deck.`
                  : `${Math.min(state.lessons.length, 6 + Math.floor((hira - 10) / 5) * 3)} words are ready for study.`}
              </p>
            </div>
            <Link to={hira < 10 ? '/kana' : '/learn'} className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-black text-indigo-700">
              Start session <ArrowRight size={17} />
            </Link>
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-xs font-black uppercase tracking-[0.18em] text-slate-400">Next unlock</p>
          {next ? (
            <>
              <div className="mt-4 flex items-center gap-3">
                <div className="grid size-11 place-items-center rounded-xl bg-amber-50 text-amber-600"><LockKeyhole size={21} /></div>
                <div><p className="font-black text-slate-950">{next.label}</p><p className="text-sm text-slate-500">{next.count - hira} hiragana to go</p></div>
              </div>
              <div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-amber-400" style={{ width: `${Math.min(100, hira / next.count * 100)}%` }} /></div>
            </>
          ) : (
            <div className="mt-4 flex items-center gap-3 text-emerald-600"><Sparkles /><p className="font-black">Every activity is unlocked!</p></div>
          )}
        </div>
      </section>

      <section className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: 'Hiragana', value: `${hira}/46`, icon: Brain, color: 'text-indigo-600 bg-indigo-50' },
          { label: 'Katakana', value: `${kata}/46`, icon: Sparkles, color: 'text-violet-600 bg-violet-50' },
          { label: 'Words mastered', value: masteredWords, icon: BookOpen, color: 'text-emerald-600 bg-emerald-50' },
          { label: 'Word accuracy', value: `${overallAccuracy}%`, icon: Trophy, color: 'text-orange-600 bg-orange-50' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className={`grid size-10 place-items-center rounded-xl ${color}`}><Icon size={20} /></div>
            <p className="mt-5 text-2xl font-black text-slate-950">{value}</p>
            <p className="mt-1 text-sm font-semibold text-slate-500">{label}</p>
          </div>
        ))}
      </section>

      <section className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-black text-slate-950">Your learning path</h2>
        <div className="mt-5 grid gap-3 md:grid-cols-4">
          {milestones.map((item) => {
            const done = hira >= item.count
            return (
              <div key={item.activity} className={`rounded-2xl border p-4 ${done ? 'border-emerald-200 bg-emerald-50' : 'border-slate-200'}`}>
                <p className={`text-xs font-black uppercase tracking-wider ${done ? 'text-emerald-600' : 'text-slate-400'}`}>{item.count} hiragana</p>
                <p className="mt-2 font-bold text-slate-900">{item.label}</p>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
