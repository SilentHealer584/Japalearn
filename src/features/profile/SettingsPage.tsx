import { useRef, useState } from 'react'
import { Download, LogOut, Trash2, Upload } from 'lucide-react'
import { PageHeader } from '../../components/layout/Shell'
import { useApp } from './AppContext'

export function SettingsPage() {
  const { profile, exportData, importData, resetProfile, deleteProfile, selectProfile } = useApp()
  const inputRef = useRef<HTMLInputElement>(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const importFile = async (file?: File) => {
    if (!file) return
    setError('')
    try {
      const parsed = JSON.parse(await file.text()) as unknown
      setMessage(importData(parsed))
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not read that backup file.')
    }
  }

  return (
    <div>
      <PageHeader eyebrow="Account" title="Settings" description="Manage your profile, portable learning data, and privacy." />
      {(message || error) && <div className={`mb-5 rounded-2xl p-4 text-sm font-bold ${error ? 'bg-rose-50 text-rose-700' : 'bg-emerald-50 text-emerald-700'}`}>{error || message}</div>}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-black text-slate-950">Learning data</h2>
          <p className="mt-2 text-sm leading-6 text-slate-500">Back up all Japalearn profiles and lessons, or import backups from Japalearn, Kana Master, and Lingo Match.</p>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <button onClick={exportData} className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-black text-white"><Download size={18} /> Export backup</button>
            <button onClick={() => inputRef.current?.click()} className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-black text-slate-700"><Upload size={18} /> Import backup</button>
            <input ref={inputRef} type="file" accept=".json,application/json" hidden onChange={(event) => void importFile(event.target.files?.[0])} />
          </div>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-black text-slate-950">Profile</h2>
          <div className="mt-4 rounded-2xl bg-slate-50 p-4">
            <p className="font-black text-slate-950">{profile?.name}</p>
            <p className="mt-1 text-sm text-slate-500">{profile?.xp} XP · {profile?.streak} day streak</p>
          </div>
          <button onClick={() => selectProfile(null)} className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 py-3 text-sm font-black text-slate-700"><LogOut size={18} /> Switch profile</button>
        </section>

        <section className="rounded-3xl border border-rose-200 bg-white p-6 shadow-sm lg:col-span-2">
          <h2 className="text-lg font-black text-rose-700">Danger zone</h2>
          <p className="mt-2 text-sm text-slate-500">These actions only affect the current profile. Export a backup first if you may want the data later.</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <button onClick={() => window.confirm('Reset all progress for this profile?') && resetProfile()} className="rounded-xl border border-rose-200 px-4 py-3 text-sm font-black text-rose-700">Reset progress</button>
            <button onClick={() => window.confirm('Permanently delete this profile?') && deleteProfile()} className="flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-3 text-sm font-black text-white"><Trash2 size={17} /> Delete profile</button>
          </div>
        </section>
      </div>
    </div>
  )
}
