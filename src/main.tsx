import { StrictMode, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/vazirmatn'
import '@fontsource-variable/inter'
import { gallery, currentIdea } from './gallery'
import './demo.css'

function Demo() {
  const picker = useRef<HTMLDialogElement>(null)
  const guide = useRef<HTMLDialogElement>(null)
  const promptText = useRef<HTMLPreElement>(null)
  const [guideTab, setGuideTab] = useState<'prompt' | 'source'>('prompt')
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'manual'>('idle')
  const [idea, setIdea] = useState(currentIdea)
  useEffect(() => {
    function navigate() {
      setIdea(currentIdea())
      setError(false)
      guide.current?.close()
      picker.current?.close()
    }
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [])
  useEffect(() => { document.title = idea.title + ' · IdeaBits' }, [idea])
  const [dark, setDark] = useState(false)
  const [error, setError] = useState(false)

  return <main data-theme={dark ? 'dark' : 'light'}>
    <header dir="ltr">
      <div className="brand">
        <svg width="32" height="34" viewBox="0 0 32 34" fill="#1367fc" aria-hidden="true">
          <path d="M2 8 15 1.5q1-.5 2 0L30 8q2 1 0 2L17 16.5q-1 .5-2 0L2 10Q0 9 2 8Z"/>
          <path d="m1 15 4-2 10 5q1 .5 2 0l10-5 4 2q2 1 0 2l-14 7q-1 .5-2 0L1 17q-2-1 0-2Z" opacity=".78"/>
          <path d="m1 22.5 4-2 10 5q1 .5 2 0l10-5 4 2q2 1 0 2l-14 7q-1 .5-2 0l-14-7q-2-1 0-2Z" opacity=".54"/>
        </svg>
        IdeaBits
        <button className="choose" aria-label="انتخاب کامپوننت" aria-haspopup="dialog" onClick={() => picker.current?.showModal()}>
          <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
            <rect x="2" y="2" width="6" height="6" rx="1.5"/><rect x="12" y="2" width="6" height="6" rx="1.5"/>
            <rect x="2" y="12" width="6" height="6" rx="1.5"/><rect x="12" y="12" width="6" height="6" rx="1.5"/>
          </svg>
          <span>{idea.title}</span>
          <svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="m3 6 5 5 5-5"/></svg>
        </button>
      </div>
      <nav>
        <button className="theme" aria-label={dark ? 'حالت روشن' : 'حالت تاریک'} onClick={() => setDark(!dark)}>
          <svg viewBox="0 0 24 24">{dark ? <><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></> : <path d="M20.5 14A9 9 0 0 1 10 3.5 9 9 0 1 0 20.5 14Z"/>}</svg>
        </button>
        <button onClick={() => {
          setGuideTab('prompt')
          setCopyStatus('idle')
          setError(false)
          guide.current?.showModal()
        }}>
          <svg viewBox="0 0 24 24"><path d="m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16"/></svg>
          راهنمای استفاده
        </button>
      </nav>
    </header>
    <section className="demo">
      <idea.Preview />
      <p className="notice">
        <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.5"/></svg>
        {idea.notice}
      </p>
    </section>
    <footer>طراحی و توسعه توسط <a href="https://aliebrahimnezhad.ir/" target="_blank" rel="noopener noreferrer" dir="ltr">AE Studio</a></footer>
    <dialog ref={picker} aria-labelledby="picker-title" onClick={event => {
      if (event.target === event.currentTarget) picker.current?.close()
    }}>
      <article>
        <button className="close" aria-label="بستن" onClick={() => picker.current?.close()}>×</button>
        <h2 id="picker-title">کامپوننت‌ها</h2>
        {gallery.map(entry =>
          <a key={entry.slug} className="entry" aria-current={idea === entry ? 'page' : undefined}
            href={'#/' + entry.slug} onClick={() => picker.current?.close()}>
            <strong dir="ltr">{entry.title}</strong>
            <span>{entry.description}</span>
            <span className="view">دموی زنده ←</span>
          </a>
        )}
      </article>
    </dialog>
    <dialog className="guide" ref={guide} aria-labelledby="guide-title" onClick={e => {
      if (e.target === e.currentTarget) guide.current?.close()
    }}>
      <article>
        <button className="close" aria-label="بستن" onClick={() => guide.current?.close()}>×</button>
        <h2 id="guide-title">استفاده از <bdi>{idea.title}</bdi></h2>
        <div className="guide-tabs" role="tablist" aria-label="راهنمای استفاده" onKeyDown={event => {
          const key = event.key
          if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(key)) return
          event.preventDefault()
          const next = key === 'Home' ? 'prompt' : key === 'End' ? 'source' : guideTab === 'prompt' ? 'source' : 'prompt'
          setGuideTab(next)
          event.currentTarget.querySelector<HTMLButtonElement>('#guide-tab-' + next)?.focus()
        }}>
          {(['prompt', 'source'] as const).map(tab => (
            <button key={tab} type="button" id={'guide-tab-' + tab} role="tab"
              aria-controls={'guide-panel-' + tab} aria-selected={guideTab === tab}
              tabIndex={guideTab === tab ? 0 : -1} onClick={() => setGuideTab(tab)}>
              {tab === 'prompt' ? 'پرامپت' : 'سورس کد'}
            </button>
          ))}
        </div>
        <section id="guide-panel-prompt" role="tabpanel" aria-labelledby="guide-tab-prompt" hidden={guideTab !== 'prompt'}>
          <div className="prompt-toolbar">
            <button className="download" type="button" onClick={async () => {
              try {
                await navigator.clipboard.writeText(idea.prompt)
                setCopyStatus('copied')
              } catch {
                const text = promptText.current
                const selection = window.getSelection()
                if (text && selection) {
                  text.focus()
                  const range = document.createRange()
                  range.selectNodeContents(text)
                  selection.removeAllRanges()
                  selection.addRange(range)
                }
                setCopyStatus('manual')
              }
            }}>کپی پرامپت</button>
            <span role="status">{copyStatus === 'copied' ? 'پرامپت کامل کپی شد' :
              copyStatus === 'manual' ? 'متن رو با میانبر کپی دستگاهت کپی کن' : ''}</span>
          </div>
          <pre className="prompt-text" ref={promptText} dir="ltr" lang="en" tabIndex={0}>{idea.prompt}</pre>
        </section>
        <section id="guide-panel-source" role="tabpanel" aria-labelledby="guide-tab-source" hidden={guideTab !== 'source'}>
          <p>فایل ZIP رو باز کن و پوشه‌ی <bdi>{idea.slug}</bdi> رو داخل <bdi>src</bdi> پروژه‌ی React و TypeScript خودت بذار.</p>
          <button className="download" onClick={async () => {
            setError(false)
            try {
              const { download } = await import('./download')
              await download(idea.slug)
            } catch { setError(true) }
          }}>دانلود سورس کامپوننت (ZIP)</button>
          {error && <p role="alert">دانلود انجام نشد. دوباره امتحان کن.</p>}
          <p>وابستگی‌ها رو در ریشه‌ی پروژه نصب کن.</p>
          <pre dir="ltr">{idea.install}</pre>
          <p>در <bdi>src/App.tsx</bdi> کامپوننت رو نمایش بده.</p>
          <pre dir="ltr">{idea.example}</pre>
        </section>
      </article>
    </dialog>
  </main>
}
createRoot(document.getElementById('root')!).render(<StrictMode><Demo /></StrictMode>)
