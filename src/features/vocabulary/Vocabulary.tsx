import { useMemo, useState, type FormEvent } from 'react'
import { Check, Eye, Hammer, Plus, RotateCcw, Sparkles, Volume2, X } from 'lucide-react'
import { LockedPanel, PageHeader } from '../../components/layout/Shell'
import { HIRAGANA, KATAKANA } from '../../data/kana'
import { accuracy, availableLessonCount, isMastered, masteredCount, unlockStatus } from '../../lib/progress'
import type { ActivityId, LessonItem } from '../../types'
import { useApp } from '../profile/AppContext'

function useVocabulary(activity: ActivityId) {
  const app = useApp()
  const hira = app.profile ? masteredCount(app.profile.kanaStats, HIRAGANA.map((item) => item.char)) : 0
  const gate = unlockStatus(activity, hira)
  const limit = availableLessonCount(hira, app.state.lessons.length)
  const lessons = app.state.lessons
    .slice(0, limit)
    .filter((lesson) => app.profile?.activeLessonIds.includes(lesson.id))
  return { ...app, hira, gate, lessons }
}

function speak(text: string) {
  if (!('speechSynthesis' in window)) return
  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = 'ja-JP'
  window.speechSynthesis.speak(utterance)
}

function EmptyDeck() {
  return <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">No active words are available. Re-enable words in Creator Studio.</div>
}

export function LearnPage() {
  const { gate, lessons, recordWord } = useVocabulary('learn')
  const [index, setIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  if (!gate.unlocked) return <><PageHeader eyebrow="Vocabulary" title="Learn words" description="Your first vocabulary deck unlocks after ten mastered hiragana." /><LockedPanel activity="learn" title="Vocabulary cards" /></>
  if (!lessons.length) return <EmptyDeck />
  const lesson = lessons[index % lessons.length]

  const rate = (correct: boolean) => {
    recordWord(lesson.id, correct)
    setFlipped(false)
    setIndex((value) => (value + 1) % lessons.length)
  }

  return (
    <div>
      <PageHeader eyebrow="Vocabulary" title="Learn words" description={`${lessons.length} words are in your current deck. Recall the meaning before revealing the card.`} />
      <div className="mx-auto max-w-2xl">
        <div className="mb-3 flex justify-between text-xs font-black uppercase tracking-wider text-slate-400"><span>Card {index % lessons.length + 1} of {lessons.length}</span><span>Tap to reveal</span></div>
        <button onClick={() => setFlipped((value) => !value)} className="flex min-h-[390px] w-full flex-col items-center justify-center rounded-[2rem] border border-slate-200 bg-white p-10 text-center shadow-xl shadow-slate-200/50 transition hover:-translate-y-1">
          {!flipped ? (
            <>
              <p className="text-7xl font-black text-slate-950">{lesson.japanese}</p>
              <p className="mt-5 text-2xl font-black text-indigo-600">{lesson.display}</p>
              <p className="mt-8 flex items-center gap-2 text-sm font-bold text-slate-400"><Eye size={17} /> Reveal meaning</p>
            </>
          ) : (
            <>
              <p className="text-sm font-black uppercase tracking-[0.2em] text-indigo-500">{lesson.group}</p>
              <h2 className="mt-4 text-4xl font-black text-slate-950">{lesson.meaning}</h2>
              <div className="mt-8 rounded-2xl bg-slate-50 p-5">
                <p className="font-bold text-slate-800">{lesson.example}</p>
                <p className="mt-2 text-sm text-slate-500">{lesson.exampleMeaning}</p>
              </div>
              <span onClick={(event) => { event.stopPropagation(); speak(lesson.japanese) }} className="mt-6 inline-flex items-center gap-2 rounded-full bg-indigo-50 px-4 py-2 text-sm font-black text-indigo-700"><Volume2 size={17} /> Listen</span>
            </>
          )}
        </button>
        {flipped && (
          <div className="mt-5 grid grid-cols-2 gap-3">
            <button onClick={() => rate(false)} className="flex items-center justify-center gap-2 rounded-2xl border-2 border-rose-200 bg-rose-50 py-4 font-black text-rose-700"><RotateCcw size={19} /> Study again</button>
            <button onClick={() => rate(true)} className="flex items-center justify-center gap-2 rounded-2xl bg-emerald-500 py-4 font-black text-white"><Check size={19} /> I knew it</button>
          </div>
        )}
      </div>
    </div>
  )
}

function shuffled<T>(items: T[]): T[] {
  return [...items].sort(() => Math.random() - 0.5)
}

export function BuilderPage() {
  const { gate, lessons, recordWord } = useVocabulary('builder')
  const [index, setIndex] = useState(0)
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null)
  if (!gate.unlocked) return <><PageHeader eyebrow="Practice" title="Word Builder" description="Strengthen word patterns by rebuilding vocabulary." /><LockedPanel activity="builder" title="Word Builder" /></>
  if (!lessons.length) return <EmptyDeck />
  const lesson = lessons[index % lessons.length]
  const stem = lesson.display.slice(0, -2)
  const ending = lesson.display.slice(-2)
  const options = shuffled(Array.from(new Set([ending, ...lessons.filter((item) => item.id !== lesson.id).map((item) => item.display.slice(-2))]))).slice(0, 4)
  if (!options.includes(ending)) options[0] = ending

  const choose = (value: string) => {
    if (feedback) return
    const correct = value === ending
    recordWord(lesson.id, correct)
    setFeedback(correct ? 'correct' : 'incorrect')
  }

  return (
    <div>
      <PageHeader eyebrow="Practice" title="Word Builder" description="Choose the missing ending to complete the word pattern." />
      <div className="mx-auto max-w-2xl rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm sm:p-12">
        <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-violet-50 text-violet-600"><Hammer /></div>
        <p className="mt-6 text-sm font-bold text-slate-400">Build “{lesson.meaning}”</p>
        <div className="mt-5 text-5xl font-black text-slate-950">{stem}<span className="ml-1 inline-block min-w-20 rounded-xl border-2 border-dashed border-indigo-300 bg-indigo-50 px-2 py-1 text-indigo-400">?</span></div>
        <div className="mt-8 grid grid-cols-2 gap-3">
          {options.map((option) => <button key={option} disabled={Boolean(feedback)} onClick={() => choose(option)} className="rounded-2xl border-2 border-slate-200 py-4 text-lg font-black hover:border-indigo-400 hover:bg-indigo-50">{option}</button>)}
        </div>
        {feedback && (
          <div className={`mt-6 rounded-2xl p-4 font-black ${feedback === 'correct' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
            {feedback === 'correct' ? 'Excellent pattern recognition!' : `The complete word is ${lesson.display}.`}
            <button onClick={() => { setIndex((value) => value + 1); setFeedback(null) }} className="ml-3 rounded-lg bg-white px-3 py-2 text-sm shadow-sm">Next</button>
          </div>
        )}
      </div>
    </div>
  )
}

export function QuizPage() {
  const { gate, lessons, recordWord } = useVocabulary('quiz')
  const [index, setIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [answered, setAnswered] = useState(false)
  const questions = useMemo(() => shuffled(lessons).slice(0, Math.min(10, lessons.length)), [lessons])
  if (!gate.unlocked) return <><PageHeader eyebrow="Challenge" title="Skill Quiz" description="Test your vocabulary recall in a focused ten-question run." /><LockedPanel activity="quiz" title="Skill Quiz" /></>
  if (!questions.length) return <EmptyDeck />
  if (index >= questions.length) return (
    <div className="mx-auto max-w-lg rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-sm">
      <TrophyCard score={score} total={questions.length} />
      <button onClick={() => { setIndex(0); setScore(0); setAnswered(false) }} className="mt-6 rounded-xl bg-indigo-600 px-6 py-3 font-black text-white">Try again</button>
    </div>
  )
  const question = questions[index]
  const options = shuffled([question, ...lessons.filter((item) => item.id !== question.id).slice(0, 3)])

  const answer = (choice: LessonItem) => {
    if (answered) return
    const correct = choice.id === question.id
    recordWord(question.id, correct)
    if (correct) setScore((value) => value + 1)
    setAnswered(true)
    window.setTimeout(() => { setIndex((value) => value + 1); setAnswered(false) }, 650)
  }

  return (
    <div>
      <PageHeader eyebrow="Challenge" title="Skill Quiz" description="Choose the Japanese word that matches the meaning." />
      <div className="mx-auto max-w-2xl rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="flex items-center justify-between text-xs font-black uppercase tracking-wider text-slate-400"><span>Question {index + 1}/{questions.length}</span><span>{score} correct</span></div>
        <div className="my-10 text-center"><p className="text-sm font-bold text-slate-400">Find the match</p><h2 className="mt-3 text-4xl font-black text-slate-950">{question.meaning}</h2></div>
        <div className="grid gap-3 sm:grid-cols-2">
          {options.map((option) => <button key={option.id} onClick={() => answer(option)} disabled={answered} className="rounded-2xl border-2 border-slate-200 p-5 text-left hover:border-indigo-400 hover:bg-indigo-50"><span className="block text-2xl font-black text-slate-950">{option.japanese}</span><span className="mt-1 block text-sm font-bold text-indigo-600">{option.display}</span></button>)}
        </div>
      </div>
    </div>
  )
}

function TrophyCard({ score, total }: { score: number; total: number }) {
  return <><div className="mx-auto grid size-20 place-items-center rounded-3xl bg-amber-50 text-amber-500"><Sparkles size={36} /></div><h2 className="mt-6 text-3xl font-black text-slate-950">Session complete</h2><p className="mt-2 text-slate-500">You scored {score} out of {total}.</p></>
}

const blankLesson = { display: '', japanese: '', meaning: '', group: '', example: '', exampleMeaning: '' }

export function CreatorPage() {
  const { gate, state, profile, addLesson, toggleLesson } = useVocabulary('creator')
  const [form, setForm] = useState(blankLesson)
  const [message, setMessage] = useState('')
  const [generating, setGenerating] = useState(false)
  if (!gate.unlocked) return <><PageHeader eyebrow="Personalize" title="Creator Studio" description="Complete hiragana to create and curate your own vocabulary library." /><LockedPanel activity="creator" title="Creator Studio" /></>

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!form.display || !form.japanese || !form.meaning) return
    addLesson({ ...form, group: form.group || 'Custom' })
    setForm(blankLesson)
    setMessage('Word added to your library.')
  }

  const generate = async () => {
    if (!form.display.trim()) return
    setGenerating(true)
    setMessage('')
    try {
      const response = await fetch('/api/generate-word', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ word: form.display }) })
      if (!response.ok) throw new Error()
      const generated = await response.json() as Partial<typeof blankLesson>
      setForm((current) => ({ ...current, ...generated }))
    } catch {
      setMessage('AI generation is unavailable. You can still enter the details manually.')
    } finally {
      setGenerating(false)
    }
  }

  return (
    <div>
      <PageHeader eyebrow="Personalize" title="Creator Studio" description="Add words to your course and choose which lessons appear in practice." />
      <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
        <form onSubmit={submit} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="flex items-center gap-2 text-lg font-black text-slate-950"><Plus className="text-indigo-600" /> Add a word</h2>
          <div className="mt-5 grid gap-4">
            <label className="text-sm font-bold text-slate-600">Romaji<input value={form.display} onChange={(event) => setForm({ ...form, display: event.target.value })} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-indigo-500" placeholder="e.g. benkyou suru" /></label>
            <button type="button" onClick={generate} disabled={generating || !form.display} className="rounded-xl border border-violet-200 bg-violet-50 py-3 text-sm font-black text-violet-700 disabled:opacity-50">{generating ? 'Generating…' : 'Auto-fill with Gemini'}</button>
            <label className="text-sm font-bold text-slate-600">Japanese<input value={form.japanese} onChange={(event) => setForm({ ...form, japanese: event.target.value })} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3" placeholder="べんきょうする" /></label>
            <label className="text-sm font-bold text-slate-600">Meaning<input value={form.meaning} onChange={(event) => setForm({ ...form, meaning: event.target.value })} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3" placeholder="To study" /></label>
            <label className="text-sm font-bold text-slate-600">Example<input value={form.example} onChange={(event) => setForm({ ...form, example: event.target.value })} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3" /></label>
            <label className="text-sm font-bold text-slate-600">Translation<input value={form.exampleMeaning} onChange={(event) => setForm({ ...form, exampleMeaning: event.target.value })} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3" /></label>
          </div>
          {message && <p className="mt-4 rounded-xl bg-slate-50 p-3 text-sm font-semibold text-slate-600">{message}</p>}
          <button className="mt-5 w-full rounded-xl bg-indigo-600 py-3 font-black text-white">Add to library</button>
        </form>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-black text-slate-950">Course library</h2>
          <p className="mt-1 text-sm text-slate-500">{profile?.activeLessonIds.length ?? 0} of {state.lessons.length} words active</p>
          <div className="mt-5 max-h-[620px] space-y-2 overflow-auto pr-1">
            {state.lessons.map((lesson) => {
              const active = profile?.activeLessonIds.includes(lesson.id)
              return <button key={lesson.id} onClick={() => toggleLesson(lesson.id)} className={`flex w-full items-center gap-3 rounded-2xl border p-3 text-left ${active ? 'border-indigo-200 bg-indigo-50' : 'border-slate-200 opacity-60'}`}><span className={`grid size-8 place-items-center rounded-lg ${active ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-400'}`}>{active ? <Check size={16} /> : <X size={16} />}</span><span className="flex-1"><span className="block font-black text-slate-900">{lesson.japanese} · {lesson.display}</span><span className="block text-xs text-slate-500">{lesson.meaning}</span></span></button>
            })}
          </div>
        </section>
      </div>
    </div>
  )
}

export function ProgressPage() {
  const { profile, state } = useApp()
  if (!profile) return null
  const hira = masteredCount(profile.kanaStats, HIRAGANA.map((item) => item.char))
  const kata = masteredCount(profile.kanaStats, KATAKANA.map((item) => item.char))
  const wordStats = state.lessons.map((lesson) => ({ lesson, stat: profile.wordStats[lesson.id] }))

  return (
    <div>
      <PageHeader eyebrow="Insights" title="Your progress" description="See what is strong, what needs review, and how close you are to the next milestone." />
      <div className="grid gap-4 sm:grid-cols-3">
        {[['Hiragana mastered', `${hira}/46`], ['Katakana mastered', `${kata}/46`], ['Words mastered', wordStats.filter(({ stat }) => isMastered(stat)).length]].map(([label, value]) => <div key={label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><p className="text-3xl font-black text-slate-950">{value}</p><p className="mt-1 text-sm font-semibold text-slate-500">{label}</p></div>)}
      </div>
      <section className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="font-black text-slate-950">Vocabulary mastery</h2>
        <div className="mt-5 grid gap-3 md:grid-cols-2">
          {wordStats.map(({ lesson, stat }) => {
            const score = Math.round(accuracy(stat) * 100)
            return <div key={lesson.id} className="rounded-2xl border border-slate-100 p-4"><div className="flex justify-between gap-3"><div><p className="font-black text-slate-900">{lesson.japanese} · {lesson.display}</p><p className="text-xs text-slate-500">{lesson.meaning}</p></div><span className={`text-sm font-black ${isMastered(stat) ? 'text-emerald-600' : 'text-slate-400'}`}>{score}%</span></div><div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100"><div className={`h-full rounded-full ${isMastered(stat) ? 'bg-emerald-500' : 'bg-indigo-400'}`} style={{ width: `${score}%` }} /></div></div>
          })}
        </div>
      </section>
    </div>
  )
}
