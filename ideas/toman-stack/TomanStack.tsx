import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { digits, format, fromInput, maxAmount, normalize, pilesFor, notes } from './money'
import type { createScene } from './scene'
import styles from './stack.module.css'

export type TomanStackProps = {
  defaultValue?: number
  onChange?: (amount: number) => void
  onSend?: (amount: number) => void
}

const quickAmounts = [100_000, 200_000, 500_000]

function Banknotes({ amount, sending }: { amount: number; sending: boolean }) {
  const host = useRef<HTMLDivElement>(null)
  const scene = useRef<ReturnType<typeof createScene> | null>(null)
  const [failed, setFailed] = useState(false)
  const [loaded, setLoaded] = useState(false)
  useEffect(() => {
    let active = true
    const fail = () => { if (active) setFailed(true) }
    if (failed) return
    const images = notes.map(async note => {
      const image = new Image()
      image.src = note.url
      await image.decode()
      return [note.value, image] as const
    })
    Promise.all([import('./scene'), Promise.all(images)]).then(([{ createScene }, decoded]) => {
      if (active && host.current) {
        scene.current = createScene(host.current, fail, new Map(decoded))
        setLoaded(true)
      }
    }).catch(fail)
    return () => {
      active = false
      scene.current?.dispose()
      scene.current = null
    }
  }, [failed])
  useEffect(() => {
    if (loaded) scene.current?.update(amount, sending)
  }, [amount, sending, loaded])

  const preview = !loaded || failed ? pilesFor(amount)[0] : undefined
  const fallback = preview && notes.find(n => n.value === preview.value)
  return <div ref={host} className={styles.stage} aria-hidden="true">
    {fallback && !sending && <div className={styles.fallback}
      style={{ backgroundImage: 'url(' + fallback.url + ')', backgroundSize:
        fallback.value === 1_000_000 ? '109% 268%' : fallback.value === 500_000 ? '102% 220%' :
        fallback.value === 200_000 || fallback.value === 50_000 ? '102% 220%' : '100% 100%',
        backgroundPosition: fallback.value === 1_000_000 ? 'center' : 'center 5%' }} />}
  </div>
}

export function TomanStack({ defaultValue = 0, onChange, onSend }: TomanStackProps) {
  const [amount, setAmount] = useState(() => normalize(defaultValue))
  const [status, setStatus] = useState<'idle' | 'sending' | 'done'>('idle')
  const input = useRef<HTMLInputElement>(null)
  const caret = useRef<number | null>(null)
  const busy = status === 'sending'
  const [draft, setDraft] = useState<number | null>(null)
  const shown = draft ?? amount
  const pendingAmount = draft === null ? amount : fromInput(draft)
  const display = shown ? format(shown) : ''

  useEffect(() => {
    if (status !== 'sending' && status !== 'done') return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const timer = window.setTimeout(() => {
      if (status === 'done') {
        setStatus('idle')
        return
      }
      setAmount(0)
      setStatus('done')
      onChange?.(0)
    }, status === 'sending' ? (reduced ? 150 : 1600) : 1250)
    return () => clearTimeout(timer)
  }, [status, onChange])

  const change = useCallback((next: number) => {
    if (next === amount) return
    setStatus('idle')
    setAmount(next)
    onChange?.(next)
  }, [amount, onChange])

  const commitDraft = useCallback(() => {
    if (draft === null) return
    setDraft(null)
    change(fromInput(draft))
  }, [change, draft])

  useEffect(() => {
    if (draft === null) return
    const timer = window.setTimeout(commitDraft, 500)
    return () => clearTimeout(timer)
  }, [commitDraft, draft])

  useLayoutEffect(() => {
    if (caret.current === null) return
    let pos = display.length
    while (pos > 0 && caret.current > 0) {
      if (digits(display[--pos])) caret.current--
    }
    input.current?.setSelectionRange(pos, pos)
    caret.current = null
  }, [display])

  return <form className={styles.card} dir="rtl" lang="fa" onSubmit={event => {
    event.preventDefault()
    if (busy || pendingAmount < 1000) return
    commitDraft()
    setStatus('sending')
    onSend?.(pendingAmount)
  }}>
    <Banknotes amount={amount} sending={status !== 'idle'} />
    <label className={styles.amount} style={{ fontSize: Math.min(9.6, 79 / Math.max(1, display.length)) + 'cqw' }}>
      <span className={styles.amountLabel}>مبلغ به تومان</span>
      <input ref={input} dir="ltr" size={1} type="text" inputMode="numeric" autoComplete="off" spellCheck={false}
        aria-label="مبلغ به تومان" readOnly={busy} placeholder="۰" value={display}
        onBlur={commitDraft}
        onFocus={e => e.currentTarget.select()}
        onChange={e => {
          const { value, selectionStart } = e.currentTarget
          const next = Math.min(maxAmount, Number(digits(value)))
          if (next === shown) return
          caret.current = digits(value.slice(selectionStart ?? value.length)).length
          setDraft(next)
        }}
        onKeyDown={e => {
          const field = e.currentTarget
          const pos = field.selectionStart ?? 0
          if (field.selectionEnd !== pos) return
          if (e.key === 'Backspace' && display[pos-1] === '٬') field.setSelectionRange(pos-1, pos-1)
          if (e.key === 'Delete' && display[pos] === '٬') field.setSelectionRange(pos+1, pos+1)
        }}
      />
    </label>
    <div className={styles.quickAmounts} role="group" aria-label="افزایش مبلغ به تومان">
      {quickAmounts.map(increment => (
        <button key={increment} type="button" disabled={busy || pendingAmount + increment > maxAmount}
          aria-label={format(increment) + ' تومان به مبلغ اضافه کن'}
          onClick={() => { setDraft(null); change(pendingAmount + increment) }}>
          <bdi dir="ltr">+ {format(increment)}</bdi>
        </button>
      ))}
    </div>
    <button type="submit" className={styles.send} disabled={busy || pendingAmount < 1000}
      data-empty={status === 'idle' && pendingAmount < 1000} aria-busy={busy} aria-live="polite">
      {status === 'sending' ? 'در حال ارسال…' : status === 'done' ? 'ارسال شد ✓' :
        <>
          <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 3 3 10.5l7.5 3L14 21 21 3ZM10.5 13.5 21 3"/>
          </svg>
          ارسال {amount ? format(amount) + ' تومان' : 'مبلغ'}
        </>}
    </button>
  </form>
}
