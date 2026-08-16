import { useState, type FormEvent } from 'react'
import { ArrowRight, Brain, BookOpen, Sparkles } from 'lucide-react'
import { useApp } from './AppContext'

export function LoginPage() {
  const { state, createProfile, selectProfile } = useApp()
  const [name, setName] = useState('')
  const profiles = Object.values(state.profiles)

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (name.trim()) createProfile(name)
  }

  return (
    <main className="min-h-screen bg-[#f7f7fb] p-4 sm:p-8">
      <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-6xl overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-xl shadow-slate-200/60 lg:grid-cols-2">
        <section className="relative overflow-hidden bg-gradient-to-br from-indigo-700 via-indigo-600 to-violet-600 p-8 text-white sm:p-12">
          <div className="relative z-10">
            <div className="grid size-14 place-items-center rounded-2xl bg-white/15 text-2xl font-black backdrop-blur">日</div>
            <p className="mt-8 text-xs font-black uppercase tracking-[0.25em] text-indigo-200">Japalearn</p>
            <h1 className="mt-4 max-w-lg text-4xl font-black leading-tight tracking-tight sm:text-5xl">Learn the characters. Unlock the language.</h1>
            <p className="mt-5 max-w-md leading-7 text-indigo-100">A guided Japanese path that connects kana mastery to useful vocabulary practice.</p>
            <div className="mt-10 space-y-3">
              {[[Brain, 'Adaptive kana practice'], [BookOpen, 'Vocabulary that unlocks with you'], [Sparkles, 'One profile, XP, and streak']].map(([Icon, label]) => {
                const Component = Icon as typeof Brain
                return <div key={label as string} className="flex items-center gap-3 rounded-2xl bg-white/10 p-4 backdrop-blur"><Component size={20} /><span className="font-bold">{label as string}</span></div>
              })}
            </div>
          </div>
          <div className="absolute -bottom-24 -right-24 size-80 rounded-full bg-violet-400/30 blur-3xl" />
        </section>

        <section className="flex items-center p-8 sm:p-12">
          <div className="w-full">
            <p className="text-sm font-black text-indigo-600">Welcome</p>
            <h2 className="mt-2 text-3xl font-black tracking-tight text-slate-950">Choose your learner profile</h2>
            {profiles.length > 0 && (
              <div className="mt-6 space-y-2">
                {profiles.map((profile) => (
                  <button key={profile.id} onClick={() => selectProfile(profile.id)} className="flex w-full items-center gap-4 rounded-2xl border border-slate-200 p-4 text-left transition hover:border-indigo-300 hover:bg-indigo-50">
                    <span className="grid size-11 place-items-center rounded-xl bg-indigo-100 font-black text-indigo-700">{profile.name.slice(0, 1).toUpperCase()}</span>
                    <span className="flex-1"><span className="block font-black text-slate-950">{profile.name}</span><span className="text-xs font-semibold text-slate-400">{profile.xp} XP · {profile.streak} day streak</span></span>
                    <ArrowRight size={18} className="text-slate-300" />
                  </button>
                ))}
              </div>
            )}
            <div className="my-7 flex items-center gap-3"><div className="h-px flex-1 bg-slate-200" /><span className="text-xs font-bold uppercase tracking-wider text-slate-400">{profiles.length ? 'or create another' : 'create your first profile'}</span><div className="h-px flex-1 bg-slate-200" /></div>
            <form onSubmit={submit}>
              <label className="text-sm font-bold text-slate-600">Your name<input value={name} onChange={(event) => setName(event.target.value)} maxLength={30} className="mt-2 w-full rounded-2xl border-2 border-slate-200 px-5 py-4 text-lg font-bold outline-none focus:border-indigo-500" placeholder="How should we call you?" /></label>
              <button disabled={!name.trim()} className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-indigo-600 py-4 font-black text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50">Begin journey <ArrowRight size={18} /></button>
            </form>
            <p className="mt-5 text-center text-xs leading-5 text-slate-400">Profiles stay privately in this browser unless you export a backup.</p>
          </div>
        </section>
      </div>
    </main>
  )
}
