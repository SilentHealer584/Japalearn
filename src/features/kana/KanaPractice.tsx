import { useMemo, useRef, useState } from 'react'
import { Check, Keyboard, LayoutGrid, RotateCcw, Sparkles, Trophy, X } from 'lucide-react'
import { HIRAGANA, KATAKANA } from '../../data/kana'
import { accuracy, isMastered, masteredCount } from '../../lib/progress'
import type { KanaCharacter, KanaType, PracticeStat } from '../../types'
import { PageHeader } from '../../components/layout/Shell'
import { useApp } from '../profile/AppContext'

type QuestionMode = 'input' | 'choice'

function chooseCard(set: KanaCharacter[], stats: Record<string, PracticeStat>): KanaCharacter {
  const weighted = set.flatMap((item) => {
    const attempts = stats[item.char]?.attempts ?? 0
    return Array(Math.max(1, 7 - Math.min(6, attempts))).fill(item)
  })
  return weighted[Math.floor(Math.random() * weighted.length)]
}

function nextCard(set: KanaCharacter[], stats: Record<string, PracticeStat>, previous?: KanaCharacter): KanaCharacter {
  let selected = chooseCard(set, stats)
  if (set.length > 1) {
    while (selected.char === previous?.char) selected = chooseCard(set, stats)
  }
  return selected
}

export function KanaPractice() {
  const { profile, recordKana } = useApp()
  const [type, setType] = useState<KanaType>('hiragana')
  const [questionMode, setQuestionMode] = useState<QuestionMode>('input')
  const set = type === 'hiragana' ? HIRAGANA : KATAKANA
  const [card, setCard] = useState(() => set[0])
  const [answer, setAnswer] = useState('')
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const stats = profile?.kanaStats ?? {}

  const options = useMemo(() => {
    const alternatives = set.filter((item) => item.romaji !== card.romaji).sort(() => Math.random() - 0.5).slice(0, 3)
    return [card, ...alternatives].sort(() => Math.random() - 0.5)
  }, [card, set])

  const mastered = masteredCount(stats, set.map((item) => item.char))

  const switchType = (nextType: KanaType) => {
    const nextSet = nextType === 'hiragana' ? HIRAGANA : KATAKANA
    setType(nextType)
    setCard(nextCard(nextSet, stats))
    setAnswer('')
    setFeedback(null)
  }

  const submit = (value: string) => {
    if (feedback) return
    const correct = value.trim().toLowerCase() === card.romaji
    recordKana(card.char, correct)
    setAnswer(value)
    setFeedback(correct ? 'correct' : 'incorrect')
  }

  const advance = () => {
    setCard(nextCard(set, stats, card))
    setAnswer('')
    setFeedback(null)
    window.setTimeout(() => inputRef.current?.focus(), 50)
  }

  return (
    <div>
      <PageHeader eyebrow="Foundation" title="Kana practice" description="Build fast recall with adaptive hiragana and katakana drills. Five attempts at 80% accuracy marks a character as mastered." />

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex rounded-xl bg-slate-200/70 p-1">
          {(['hiragana', 'katakana'] as const).map((item) => (
            <button key={item} onClick={() => switchType(item)} className={`rounded-lg px-4 py-2 text-sm font-black capitalize ${type === item ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500'}`}>{item}</button>
          ))}
        </div>
        <div className="flex rounded-xl border border-slate-200 bg-white p-1">
          <button onClick={() => setQuestionMode('input')} className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-bold ${questionMode === 'input' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-400'}`}><Keyboard size={17} /> Type</button>
          <button onClick={() => setQuestionMode('choice')} className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-bold ${questionMode === 'choice' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-400'}`}><LayoutGrid size={17} /> Choose</button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <section className="flex min-h-[500px] flex-col rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-black uppercase tracking-wider text-indigo-600">{type}</span>
            <span className="text-sm font-bold text-slate-400">{mastered} / 46 mastered</span>
          </div>
          <div className="flex flex-1 flex-col items-center justify-center py-8 text-center">
            <p className="text-sm font-bold text-slate-400">What sound does this make?</p>
            <div className="my-6 text-[7rem] font-black leading-none text-slate-950 sm:text-[9rem]">{card.char}</div>

            {questionMode === 'input' ? (
              <form className="w-full max-w-sm" onSubmit={(event) => { event.preventDefault(); submit(answer) }}>
                <input
                  ref={inputRef}
                  autoFocus
                  value={answer}
                  disabled={Boolean(feedback)}
                  onChange={(event) => setAnswer(event.target.value)}
                  placeholder="Type romaji"
                  aria-label="Romaji answer"
                  className="w-full rounded-2xl border-2 border-slate-200 px-5 py-4 text-center text-xl font-black outline-none transition focus:border-indigo-500"
                />
                {!feedback && <button className="mt-3 w-full rounded-xl bg-indigo-600 py-3 text-sm font-black text-white hover:bg-indigo-700">Check answer</button>}
              </form>
            ) : (
              <div className="grid w-full max-w-md grid-cols-2 gap-3">
                {options.map((option) => (
                  <button key={option.char} disabled={Boolean(feedback)} onClick={() => submit(option.romaji)} className="rounded-2xl border-2 border-slate-200 py-4 text-lg font-black text-slate-700 transition hover:border-indigo-400 hover:bg-indigo-50">{option.romaji}</button>
                ))}
              </div>
            )}

            {feedback && (
              <div className={`mt-5 w-full max-w-md rounded-2xl p-4 ${feedback === 'correct' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                <div className="flex items-center justify-center gap-2 font-black">
                  {feedback === 'correct' ? <Check /> : <X />}
                  {feedback === 'correct' ? 'Correct! +10 XP' : `The answer is ${card.romaji}`}
                </div>
                <button onClick={advance} className="mt-3 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2 text-sm font-black shadow-sm">Next <RotateCcw size={15} /></button>
              </div>
            )}
          </div>
        </section>

        <aside className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="font-black text-slate-950">Mastery map</h2>
            <Trophy size={19} className="text-amber-500" />
          </div>
          <p className="mt-1 text-xs text-slate-400">Darker tiles are stronger.</p>
          <div className="mt-5 grid grid-cols-5 gap-2">
            {set.map((item) => {
              const stat = stats[item.char]
              const score = accuracy(stat)
              const done = isMastered(stat)
              return (
                <button
                  key={item.char}
                  title={`${item.romaji}: ${Math.round(score * 100)}%`}
                  onClick={() => { setCard(item); setAnswer(''); setFeedback(null) }}
                  className={`aspect-square rounded-xl text-lg font-black transition hover:scale-105 ${
                    done ? 'bg-emerald-500 text-white' : score > 0.5 ? 'bg-indigo-300 text-indigo-950' : score > 0 ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-400'
                  }`}
                >
                  {item.char}
                </button>
              )
            })}
          </div>
          <div className="mt-5 flex items-start gap-3 rounded-2xl bg-violet-50 p-4 text-violet-700">
            <Sparkles size={18} className="mt-0.5 shrink-0" />
            <p className="text-xs font-semibold leading-5">{type === 'hiragana' ? 'Hiragana mastery unlocks vocabulary activities.' : 'Katakana is your advanced parallel track and always awards shared XP.'}</p>
          </div>
        </aside>
      </div>
    </div>
  )
}
