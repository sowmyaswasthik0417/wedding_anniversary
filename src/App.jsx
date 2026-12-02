import { useEffect, useMemo, useRef, useState } from 'react'
import Scene from './Scene'
import { config as C } from './config'
import { initScroll, scroll } from './scroll'

const fmt = (s) => s.replaceAll('{him}', C.him).replaceAll('{her}', C.her)

function useNow() {
  const [n, setN] = useState(Date.now())
  useEffect(() => { const i = setInterval(() => setN(Date.now()), 1000); return () => clearInterval(i) }, [])
  return n
}

// Card that tilts in 3D and shifts a glossy highlight following the pointer
function Tilt({ children, className = '', onClick }) {
  const move = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width
    const py = (e.clientY - r.top) / r.height
    e.currentTarget.style.setProperty('--ry', `${(px - 0.5) * 16}deg`)
    e.currentTarget.style.setProperty('--rx', `${-(py - 0.5) * 16}deg`)
    e.currentTarget.style.setProperty('--mx', `${px * 100}%`)
    e.currentTarget.style.setProperty('--my', `${py * 100}%`)
  }
  const leave = (e) => {
    e.currentTarget.style.setProperty('--ry', '0deg')
    e.currentTarget.style.setProperty('--rx', '0deg')
  }
  return (
    <div className={`tilt ${className}`} onPointerMove={move} onPointerLeave={leave} onClick={onClick}>
      {children}
      <span className="sheen" aria-hidden="true" />
    </div>
  )
}

function ScrollProgress() {
  const bar = useRef()
  useEffect(() => {
    let raf
    const loop = () => {
      if (bar.current) bar.current.style.transform = `scaleX(${scroll.t})`
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [])
  return <div className="progress-track"><div className="progress-bar" ref={bar} /></div>
}

function Counter() {
  const now = useNow()
  const left = new Date(C.anniversary) - now
  const p = left > 0 ? left : now - new Date(C.weddingDate)
  const u = [
    ['Days', Math.floor(p / 864e5)],
    ['Hours', Math.floor(p / 36e5) % 24],
    ['Minutes', Math.floor(p / 6e4) % 60],
    ['Seconds', Math.floor(p / 1e3) % 60],
  ]
  return (
    <section className="sec rv">
      <h2>{left > 0 ? 'Counting down to our day' : 'Married for'}</h2>
      <div className="count">
        {u.map(([l, v]) => {
          const val = String(v).padStart(2, '0')
          return (
            <div key={l}>
              <b key={val} className="tick">{val}</b>
              <span>{l}</span>
            </div>
          )
        })}
      </div>
      <div className="stats">
        {[
          ['since we first connected', C.firstConnect],
          ['since we found each other again', C.reconnect],
          ['since we got engaged', C.engaged],
          ['of being married', C.weddingDate],
        ].map(([l, d], idx) => (
          <div key={l} style={{ '--d': `${idx * 100}ms` }}>
            <b>{Math.max(0, Math.floor((now - new Date(d)) / 864e5))}</b> days {l}
          </div>
        ))}
      </div>
      <p className="soft">{left > 0 ? 'until we celebrate one beautiful year 💍' : 'and every day I choose you again 💞'}</p>
    </section>
  )
}

function Chapters({ onZoom }) {
  return (
    <section className="sec chapters">
      <h2 className="rv">Our journey</h2>
      <div className="timeline">
        {C.timeline.map((c, i) => (
          <div key={i} className={`chap rv ${i % 2 ? 'rev' : ''}`}>
            <Tilt className="chap-media" onClick={() => onZoom({ src: C.photos[c.photo], title: c.title, date: c.date })}>
              <img src={C.photos[c.photo]} alt={c.title} />
              <span className="zoom-hint">Tap to view</span>
            </Tilt>
            <div className="chap-copy">
              <small>{c.date}</small>
              <h3>{c.title}</h3>
              <p>{c.text}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

function Reasons() {
  return (
    <section className="sec">
      <h2 className="rv">Reasons I love you</h2>
      <p className="soft rv">tap a card</p>
      <div className="grid">
        {C.reasons.map(([t, b], i) => (
          <div
            key={i}
            className="flip rv"
            style={{ '--d': `${i * 90}ms` }}
            onClick={(e) => e.currentTarget.classList.toggle('on')}
          >
            <div className="flip-in">
              <div className="face front"><small>Reason #{i + 1}</small><h3>{t}</h3></div>
              <div className="face back"><p>{b}</p></div>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

function Letter() {
  const full = fmt(C.letter), ref = useRef()
  const [n, setN] = useState(0), [go, setGo] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setGo(true), { threshold: 0.35 })
    io.observe(ref.current); return () => io.disconnect()
  }, [])
  useEffect(() => {
    if (!go) return
    const i = setInterval(() => setN((v) => (v >= full.length ? (clearInterval(i), v) : v + 1)), 28)
    return () => clearInterval(i)
  }, [go, full])
  const done = n >= full.length
  return (
    <section className="sec">
      <div className="letter rv" ref={ref}>
        <p>
          {full.slice(0, n)}
          {!done && go && <span className="caret" aria-hidden="true" />}
          <span style={{ opacity: 0 }}>{full.slice(n)}</span>
        </p>
        <div className={`sign script ${done ? 'show' : ''}`}>Forever yours, {C.her}</div>
      </div>
    </section>
  )
}

function Finale({ celebrated, onCelebrate }) {
  const em = ['💖', '💕', '❤️', '✨', '🌹', '💍', '🥂', '💫']
  const bits = useMemo(
    () => Array.from({ length: 85 }, (_, i) => ({
      e: em[i % em.length],
      l: Math.random() * 100,
      d: Math.random() * 2.2,
      t: 3 + Math.random() * 3.2,
      s: 16 + Math.random() * 26,
      drift: (Math.random() - 0.5) * 140,
    })), [])
  const burst = useMemo(
    () => Array.from({ length: 24 }, (_, i) => {
      const angle = (i / 24) * Math.PI * 2
      const dist = 110 + Math.random() * 140
      return {
        e: em[i % em.length],
        tx: `${Math.cos(angle) * dist}px`,
        ty: `${Math.sin(angle) * dist}px`,
        s: 18 + Math.random() * 16,
      }
    }), [])

  return (
    <section className="sec fin">
      {!celebrated ? (
        <>
          <h2 className="rv">One last thing…</h2>
          <button className="btn btn-glow" onClick={onCelebrate}>Tap for my surprise 💝</button>
        </>
      ) : (
        <div className="boom">
          <div className="ring-burst" aria-hidden="true" />
          {burst.map((p, i) => (
            <span
              key={i}
              className="burst-bit"
              style={{ '--tx': p.tx, '--ty': p.ty, fontSize: p.s }}
              aria-hidden="true"
            >
              {p.e}
            </span>
          ))}
          <h1 className="grad">Happy 1st Anniversary</h1>
          <p className="script big">I love you, {C.him}</p>
          <p className="soft">Now come here — a real hug is waiting 🤍</p>
        </div>
      )}
      {celebrated && bits.map((x, i) => (
        <span
          key={i}
          className="bit"
          style={{ left: x.l + '%', fontSize: x.s, animationDelay: x.d + 's', animationDuration: x.t + 's', '--drift': `${x.drift}px` }}
        >
          {x.e}
        </span>
      ))}
    </section>
  )
}

export default function App() {
  const [on, setOn] = useState(false)
  const [celebrated, setCelebrated] = useState(false)
  const [zoomed, setZoomed] = useState(null)
  const gateBits = useMemo(
    () => Array.from({ length: 18 }, (_, i) => ({
      left: `${5 + ((i * 53) % 90)}%`,
      top: `${8 + ((i * 37) % 84)}%`,
      delay: `${(i % 6) * 0.6}s`,
      dur: `${4 + (i % 4)}s`,
      char: i % 3 === 0 ? '✨' : i % 3 === 1 ? '💖' : '🌸',
    })), [])

  useEffect(initScroll, [])
  useEffect(() => { document.body.style.overflow = on && !zoomed ? '' : 'hidden' }, [on, zoomed])
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && e.target.classList.add('in')), { threshold: 0.16 })
    document.querySelectorAll('.rv').forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])
  useEffect(() => {
    if (!zoomed) return
    const onKey = (e) => e.key === 'Escape' && setZoomed(null)
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [zoomed])

  return (
    <>
      <Scene celebrate={celebrated} />
      <ScrollProgress />
      <div className={`gate ${on ? 'gone' : ''}`}>
        <div className="gate-ambient" aria-hidden="true">
          {gateBits.map((g, i) => (
            <span key={i} style={{ left: g.left, top: g.top, animationDelay: g.delay, animationDuration: g.dur }}>{g.char}</span>
          ))}
        </div>
        <div className="pulse-wrap">
          <div className="pulse-ring" aria-hidden="true" />
          <div className="pulse">💌</div>
        </div>
        <p className="script big">A little surprise, just for you…</p>
        <button className="btn btn-glow" onClick={() => { scrollTo(0, 0); setOn(true) }}>Open</button>
      </div>
      <main>
        <section className={`sec hero ${on ? 'show' : ''}`}>
          <p className="kicker">10 · 12 · 2025</p>
          <h1 className="grad">Happy 1st Anniversary</h1>
          <p className="script big hero-name">{C.him}</p>
          <div className="cue">scroll ↓</div>
        </section>
        <Counter />
        <Chapters onZoom={setZoomed} />
        <section className="sec gal">
          <h2 className="rv">Turn around, my love</h2>
          <p className="soft rv">every moment of us, orbiting you ✨</p>
        </section>
        <Reasons />
        <Letter />
        <Finale celebrated={celebrated} onCelebrate={() => setCelebrated(true)} />
      </main>
      {zoomed && (
        <div className="lightbox" onClick={() => setZoomed(null)} role="dialog" aria-modal="true" aria-label={zoomed.title}>
          <div className="lightbox-in" onClick={(e) => e.stopPropagation()}>
            <button className="lightbox-close" onClick={() => setZoomed(null)} aria-label="Close">×</button>
            <img src={zoomed.src} alt={zoomed.title} />
            <div className="lightbox-cap">
              <small>{zoomed.date}</small>
              <span>{zoomed.title}</span>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
