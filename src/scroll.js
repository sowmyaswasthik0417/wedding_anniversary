// Shared scroll progress (0 → 1) read by the 3D scene every frame
export const scroll = { t: 0 }
export const initScroll = () => {
  const f = () => {
    const m = document.documentElement.scrollHeight - innerHeight
    scroll.t = m > 0 ? Math.min(1, scrollY / m) : 0
  }
  addEventListener('scroll', f, { passive: true })
  f()
  return () => removeEventListener('scroll', f)
}
