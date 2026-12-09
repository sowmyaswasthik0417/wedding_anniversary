import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Scene from './Scene'
import { config as C, resolvePhoto } from './config'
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

function Chapters({ onOpenPhoto }) {
  return (
    <section className="sec chapters">
      <h2 className="rv">Our journey</h2>
      <div className="timeline">
        {C.timeline.map((c, i) => {
          const src = resolvePhoto(c.photo)
          const idx = C.photos.indexOf(src)
          return (
            <div key={i} className={`chap rv ${i % 2 ? 'rev' : ''}`}>
              <Tilt
                className="chap-media"
                onClick={() => onOpenPhoto(idx >= 0 ? idx : 0)}
              >
                <img src={src} alt={c.title} />
                <span className="zoom-hint">Tap to view</span>
              </Tilt>
              <div className="chap-copy">
                <small>{c.date}</small>
                <h3>{c.title}</h3>
                <p>{c.text}</p>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}

function GallerySection({ galleryPaused, onTogglePause, onSpin, onOpenAll, onOpenPhoto }) {
  return (
    <section className="sec gal">
      <div className="gal-head">
        <h2 className="rv">Turn around, my love</h2>
        <p className="soft rv">every moment of us, orbiting you ✨ · tap any photo</p>
      </div>
      <div className="gal-dock rv">
        <div className="gal-controls">
          <button className="gal-btn" onClick={() => onSpin(0.6)} aria-label="Spin gallery left">‹</button>
          <button className="gal-btn gal-btn-wide" onClick={onTogglePause}>
            {galleryPaused ? '▶ Resume orbit' : '⏸ Pause orbit'}
          </button>
          <button className="gal-btn" onClick={() => onSpin(-0.6)} aria-label="Spin gallery right">›</button>
          <button className="gal-btn gal-btn-accent" onClick={onOpenAll}>
            ✨ All {C.photos.length} photos
          </button>
        </div>
        <div className="gal-strip" role="list" aria-label="Photo memories strip">
          {C.photos.map((src, i) => (
            <button
              key={src}
              className="gal-thumb"
              onClick={() => onOpenPhoto(i)}
              aria-label={`View memory ${i + 1}`}
            >
              <img src={src} alt={`Memory ${i + 1}`} loading="lazy" />
            </button>
          ))}
        </div>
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

function parseLetterSegments(raw) {
  const parts = []
  const re = /<strong>([\s\S]*?)<\/strong>/g
  let last = 0
  for (const m of raw.matchAll(re)) {
    if (m.index > last) parts.push({ text: raw.slice(last, m.index), bold: false })
    parts.push({ text: m[1], bold: true })
    last = m.index + m[0].length
  }
  if (last < raw.length) parts.push({ text: raw.slice(last), bold: false })
  return parts
}

function Letter({ ready }) {
  const segments = useMemo(() => parseLetterSegments(fmt(C.letter)), [])
  const totalLen = useMemo(() => segments.reduce((s, seg) => s + seg.text.length, 0), [segments])
  const ref = useRef()
  const [n, setN] = useState(0), [go, setGo] = useState(false)
  useEffect(() => {
    if (!ready) {
      setGo(false)
      setN(0)
      return
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.intersectionRatio >= 0.12) setGo(true)
        else if (!e.isIntersecting) {
          setGo(false)
          setN(0)
        }
      },
      { threshold: [0, 0.12] },
    )
    io.observe(ref.current)
    return () => io.disconnect()
  }, [ready])
  useEffect(() => {
    if (!go) return
    const i = setInterval(() => setN((v) => (v >= totalLen ? (clearInterval(i), v) : v + 1)), 18)
    return () => clearInterval(i)
  }, [go, totalLen])
  const done = n >= totalLen
  let rem = n
  const visible = segments.map((seg, idx) => {
    if (rem <= 0) return null
    const take = Math.min(seg.text.length, rem)
    rem -= take
    const chunk = seg.text.slice(0, take)
    return seg.bold ? <strong key={idx}>{chunk}</strong> : <span key={idx}>{chunk}</span>
  })
  let skip = n
  const hidden = segments.map((seg, idx) => {
    const start = Math.min(seg.text.length, skip)
    skip -= start
    const chunk = seg.text.slice(start)
    if (!chunk) return null
    return seg.bold ? <strong key={idx}>{chunk}</strong> : <span key={idx}>{chunk}</span>
  })
  return (
    <section className="sec">
      <div className="letter rv" ref={ref}>
        <p>
          {visible}
          {!done && go && <span className="caret" aria-hidden="true" />}
          <span style={{ opacity: 0 }}>{hidden}</span>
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
          <p className="script big">I love you, Swasthik</p>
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
  const [theme, setTheme] = useState(() => {
    try { return localStorage.getItem('anniv-theme') === 'light' ? 'light' : 'dark' } catch { return 'dark' }
  })
  const [on, setOn] = useState(false)
  const [celebrated, setCelebrated] = useState(false)
  const [zoomIdx, setZoomIdx] = useState(null)
  const [showAll, setShowAll] = useState(false)
  const [galleryPaused, setGalleryPaused] = useState(false)
  const [galleryOffset, setGalleryOffset] = useState(0)
  const [dismissRotate, setDismissRotate] = useState(false)
  const touchStartX = useRef(null)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try { localStorage.setItem('anniv-theme', theme) } catch {}
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', theme === 'light' ? '#fdf8f3' : '#070b1a')
  }, [theme])

  const timelineMeta = useMemo(() => {
    const map = new Map()
    C.timeline.forEach((c) => map.set(resolvePhoto(c.photo), { title: c.title, date: c.date }))
    return map
  }, [])

  const gateBits = useMemo(
    () => Array.from({ length: 18 }, (_, i) => ({
      left: `${5 + ((i * 53) % 90)}%`,
      top: `${8 + ((i * 37) % 84)}%`,
      delay: `${(i % 6) * 0.6}s`,
      dur: `${4 + (i % 4)}s`,
      char: i % 3 === 0 ? '✨' : i % 3 === 1 ? '💖' : '🌸',
    })), [])

  const stepPhoto = useCallback((delta) => {
    setZoomIdx((curr) => {
      if (curr === null) return null
      const len = C.photos.length
      return (curr + delta + len) % len
    })
  }, [])

  useEffect(initScroll, [])
  useEffect(() => {
    document.body.style.overflow = on && zoomIdx === null && !showAll ? '' : 'hidden'
  }, [on, zoomIdx, showAll])

  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && e.target.classList.add('in')), { threshold: 0.16 })
    document.querySelectorAll('.rv').forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (zoomIdx === null && !showAll) return
    const onKey = (e) => {
      if (e.key === 'Escape') {
        if (zoomIdx !== null) setZoomIdx(null)
        else setShowAll(false)
      } else if (zoomIdx !== null && e.key === 'ArrowLeft') {
        stepPhoto(-1)
      } else if (zoomIdx !== null && e.key === 'ArrowRight') {
        stepPhoto(1)
      }
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [zoomIdx, showAll, stepPhoto])

  const openPhoto = useCallback((idx) => {
    if (!on) return
    setZoomIdx(idx)
  }, [on])

  const currentSrc = zoomIdx !== null ? C.photos[zoomIdx] : null
  const currentMeta = currentSrc ? timelineMeta.get(currentSrc) : null

  return (
    <>
      <Scene
        celebrate={celebrated}
        theme={theme}
        galleryOffset={galleryOffset}
        galleryPaused={galleryPaused}
        onSelectPhoto={(idx) => {
          if (on && zoomIdx === null && !showAll) setZoomIdx(idx)
        }}
      />
      <ScrollProgress />
      <button
        className="theme-toggle"
        onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
      >
        <span aria-hidden="true">{theme === 'dark' ? '☀️' : '🌙'}</span>
        <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
      </button>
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
        <button
          className="btn btn-glow"
          onClick={() => {
            window.scrollTo({ top: 0, behavior: 'instant' })
            setOn(true)
            screen.orientation?.lock?.('landscape').catch(() => {})
          }}
        >
          Open
        </button>
      </div>
      {!dismissRotate && (
        <div className="rotate-overlay" role="dialog" aria-live="polite" aria-label="Rotate device to landscape">
          <div className="rotate-phone" aria-hidden="true">📱</div>
          <h2 className="rotate-title">Rotate to Landscape</h2>
          <p className="rotate-sub">
            Turn on <strong>Auto-Rotate</strong> and tilt your phone sideways for the best 3D experience ✨
          </p>
          <button className="rotate-skip" onClick={() => setDismissRotate(true)}>
            Continue in portrait
          </button>
        </div>
      )}
      <main>
        <section className={`sec hero ${on ? 'show' : ''}`}>
          <div className="hero-card">
            <p className="kicker">10 · 12 · 2025</p>
            <h1 className="grad">Happy 1st Anniversary</h1>
            <p className="script big hero-name">{C.him}</p>
          </div>
          <div className="cue">scroll ↓</div>
        </section>
        <Counter />
        <Chapters onOpenPhoto={openPhoto} />
        <GallerySection
          galleryPaused={galleryPaused}
          onTogglePause={() => setGalleryPaused((p) => !p)}
          onSpin={(delta) => setGalleryOffset((o) => o + delta)}
          onOpenAll={() => setShowAll(true)}
          onOpenPhoto={openPhoto}
        />
        {/* <Reasons /> */}
        <Letter ready={on} />
        <Finale celebrated={celebrated} onCelebrate={() => setCelebrated(true)} />
      </main>

      {showAll && (
        <div className="gal-modal" onClick={() => setShowAll(false)} role="dialog" aria-modal="true" aria-label="All our photos">
          <div className="gal-modal-in" onClick={(e) => e.stopPropagation()}>
            <div className="gal-modal-head">
              <div>
                <h3>All Our Moments</h3>
                <p className="soft">{C.photos.length} memories · tap any photo to view</p>
              </div>
              <button className="lightbox-close static-close" onClick={() => setShowAll(false)} aria-label="Close gallery">×</button>
            </div>
            <div className="gal-grid">
              {C.photos.map((src, i) => {
                const meta = timelineMeta.get(src)
                return (
                  <button key={src} className="gal-card" onClick={() => setZoomIdx(i)}>
                    <img src={src} alt={meta?.title ?? `Memory ${i + 1}`} loading="lazy" />
                    <span className="gal-card-badge">{meta ? meta.title : `#${i + 1}`}</span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {zoomIdx !== null && currentSrc && (
        <div
          className="lightbox"
          onClick={() => setZoomIdx(null)}
          onTouchStart={(e) => { touchStartX.current = e.touches[0].clientX }}
          onTouchEnd={(e) => {
            if (touchStartX.current === null) return
            const dx = e.changedTouches[0].clientX - touchStartX.current
            touchStartX.current = null
            if (Math.abs(dx) > 45) stepPhoto(dx > 0 ? -1 : 1)
          }}
          role="dialog"
          aria-modal="true"
          aria-label={currentMeta?.title ?? `Memory ${zoomIdx + 1}`}
        >
          <div className="lightbox-in" onClick={(e) => e.stopPropagation()}>
            <button className="lightbox-close" onClick={() => setZoomIdx(null)} aria-label="Close">×</button>
            <div className="lightbox-stage">
              <button className="lightbox-nav prev" onClick={() => stepPhoto(-1)} aria-label="Previous photo">‹</button>
              <img src={currentSrc} alt={currentMeta?.title ?? `Memory ${zoomIdx + 1}`} />
              <button className="lightbox-nav next" onClick={() => stepPhoto(1)} aria-label="Next photo">›</button>
            </div>
            <div className="lightbox-cap">
              <small>{currentMeta ? currentMeta.date : `Memory ${zoomIdx + 1} of ${C.photos.length}`}</small>
              <span>{currentMeta ? currentMeta.title : `${C.her} & ${C.him}`}</span>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
