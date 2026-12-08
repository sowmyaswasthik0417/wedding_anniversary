import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Lightformer, Sparkles, useTexture } from '@react-three/drei'
import * as THREE from 'three'
import { config } from './config'
import { scroll } from './scroll'

const { damp } = THREE.MathUtils

const isBlockedTarget = (e) =>
  Boolean(e.nativeEvent?.target?.closest?.('button, a, .tilt, .flip, .gal-controls, .gal-strip, .gal-modal, .lightbox, .gate, .theme-toggle'))

// A 3D heart, extruded from a 2D shape
function makeHeartGeo() {
  const s = new THREE.Shape()
  s.moveTo(25, 25)
  s.bezierCurveTo(25, 25, 20, 0, 0, 0)
  s.bezierCurveTo(-30, 0, -30, 35, -30, 35)
  s.bezierCurveTo(-30, 55, -10, 77, 25, 95)
  s.bezierCurveTo(60, 77, 80, 55, 80, 35)
  s.bezierCurveTo(80, 35, 80, 0, 50, 0)
  s.bezierCurveTo(35, 0, 25, 25, 25, 25)
  const g = new THREE.ExtrudeGeometry(s, { depth: 20, bevelThickness: 8, bevelSize: 6, bevelSegments: 5, curveSegments: 24 })
  g.scale(0.01, 0.01, 0.01)
  g.rotateZ(Math.PI)
  g.center()
  return g
}

// Tiny hearts drifting upward with gentle sway and pulse
function Hearts({ count = 48, celebrate = false }) {
  const ref = useRef()
  const geo = useMemo(makeHeartGeo, [])
  const o = useMemo(() => new THREE.Object3D(), [])
  const d = useMemo(
    () => Array.from({ length: count }, () => ({
      x: (Math.random() - 0.5) * 24, y: Math.random() * 18 - 9, z: (Math.random() - 0.5) * 24,
      s: 0.12 + Math.random() * 0.22, v: 0.22 + Math.random() * 0.42, p: Math.random() * 6.28,
    })), [count])
  useEffect(() => {
    const c = ['#ff5e8a', '#ff8fab', '#f5d28a', '#ff3d6e']
    d.forEach((_, i) => ref.current.setColorAt(i, new THREE.Color(c[i % 4])))
    ref.current.instanceColor.needsUpdate = true
  }, [d])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    const speedMult = celebrate ? 1.7 : 1
    d.forEach((h, i) => {
      const y = ((h.y + t * h.v * speedMult + 9) % 18) - 9
      o.position.set(h.x + Math.sin(t * 0.6 + h.p) * 0.65, y, h.z + Math.cos(t * 0.45 + h.p) * 0.4)
      o.rotation.set(Math.sin(t * 0.4 + h.p) * 0.15, t * 0.65 + h.p, Math.sin(t + h.p) * 0.22)
      o.scale.setScalar(h.s * (1 + Math.sin(t * 2.4 + h.p) * 0.12))
      o.updateMatrix()
      ref.current.setMatrixAt(i, o.matrix)
    })
    ref.current.instanceMatrix.needsUpdate = true
  })
  return (
    <instancedMesh ref={ref} args={[geo, undefined, count]}>
      <meshStandardMaterial roughness={0.28} metalness={0.25} />
    </instancedMesh>
  )
}

// Two interlocked golden wedding rings (hero) with floating motion and halo sparkles
function Rings({ isLight = false }) {
  const g = useRef()
  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime
    g.current.rotation.y = t * 0.52
    g.current.rotation.x = Math.sin(t * 0.45) * 0.28
    g.current.rotation.z = Math.cos(t * 0.35) * 0.12
    g.current.position.y = Math.sin(t * 1.1) * 0.15
    g.current.scale.setScalar(damp(g.current.scale.x, scroll.t < 0.15 ? 0.68 : 0, 3.2, dt))
  })
  const gold = <meshStandardMaterial color={isLight ? '#d39738' : '#f5d28a'} metalness={0.95} roughness={0.16} />
  return (
    <group ref={g}>
      <mesh position={[-0.4, 0, 0]}><torusGeometry args={[0.8, 0.09, 32, 96]} />{gold}</mesh>
      <mesh position={[0.4, 0, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.8, 0.09, 32, 96]} />{gold}</mesh>
      <Sparkles count={24} scale={[2.2, 1.6, 2.2]} size={1.8} speed={0.5} color={isLight ? '#de4776' : '#ffd6e2'} />
    </group>
  )
}

// Big glowing heart (finale) with organic heartbeat pulse & orbiting mini hearts
function BigHeart({ celebrate = false }) {
  const g = useRef()
  const mat = useRef()
  const orbit = useRef()
  const geo = useMemo(makeHeartGeo, [])
  const orbitAngles = useMemo(() => Array.from({ length: 8 }, (_, i) => (i / 8) * Math.PI * 2), [])
  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime
    const beat = Math.pow(Math.max(0, Math.sin(t * 2.2)), 6) * 0.1 + Math.pow(Math.max(0, Math.sin(t * 2.2 - 0.55)), 8) * 0.07
    const targetScale = scroll.t > 0.86 ? (celebrate ? 2.15 : 1.9) * (1 + beat) : 0
    g.current.scale.setScalar(damp(g.current.scale.x, targetScale, 3.2, dt))
    g.current.rotation.y = Math.sin(t * 0.65) * 0.55
    g.current.position.y = Math.sin(t * 1.3) * 0.14
    if (mat.current) {
      mat.current.emissiveIntensity = damp(mat.current.emissiveIntensity, (celebrate ? 0.85 : 0.45) + beat * 1.8, 4, dt)
    }
    if (orbit.current) {
      orbit.current.rotation.y = t * (celebrate ? 1.2 : 0.55)
      orbit.current.rotation.z = Math.sin(t * 0.4) * 0.25
      orbit.current.scale.setScalar(damp(orbit.current.scale.x, scroll.t > 0.86 && celebrate ? 1 : 0, 3, dt))
    }
  })
  return (
    <group>
      <mesh ref={g} geometry={geo} scale={0}>
        <meshStandardMaterial ref={mat} color="#ff3d6e" emissive="#ff1f55" emissiveIntensity={0.45} metalness={0.32} roughness={0.22} />
      </mesh>
      <group ref={orbit} scale={0}>
        {orbitAngles.map((a, i) => (
          <mesh
            key={i}
            geometry={geo}
            position={[Math.cos(a) * 2.3, Math.sin(a * 2) * 0.45, Math.sin(a) * 2.3]}
            rotation={[0, -a, 0]}
            scale={0.22}
          >
            <meshStandardMaterial color={i % 2 ? '#f5d28a' : '#ff8fab'} emissive={i % 2 ? '#f5d28a' : '#ff3d6e'} emissiveIntensity={0.4} metalness={0.4} roughness={0.25} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

// Photos arranged in a lush two-tier orbital gallery (or single ring for small sets)
function Gallery({ galleryOffset = 0, galleryPaused = false, isLight = false, onSelectPhoto }) {
  const g = useRef()
  const frameRefs = useRef([])
  const spinRef = useRef(0)
  const [hovered, setHovered] = useState(null)
  const tex = useTexture(config.photos)

  const twoTier = config.photos.length > 14
  const H = twoTier ? 3.15 : 3.85
  const gap = twoTier ? 0.68 : 0.8

  const { R, items } = useMemo(() => {
    tex.forEach((t) => { t.colorSpace = THREE.SRGBColorSpace })
    const ws = tex.map((t) => Math.min(4.8, (H * t.image.width) / t.image.height))

    if (!twoTier) {
      const radius = Math.max(6.2, ws.reduce((a, w) => a + w + gap, 0) / (Math.PI * 2))
      let acc = 0
      const list = ws.map((w, i) => {
        const a = (acc + w / 2) / radius
        acc += w + gap
        return { a, w, baseY: Math.sin(i * 1.3) * 0.45 }
      })
      return { R: radius, items: list }
    }

    const tiers = [[], []]
    ws.forEach((w, i) => tiers[i % 2].push({ i, w }))
    const tierCircumferences = tiers.map((tier) => tier.reduce((sum, it) => sum + it.w + gap, 0))
    const radius = Math.max(7.2, Math.max(...tierCircumferences) / (Math.PI * 2))

    const list = new Array(ws.length)
    tiers.forEach((tier, tierIdx) => {
      const totalArc = tierCircumferences[tierIdx]
      const extraGap = (Math.PI * 2 * radius - totalArc) / tier.length
      const halfStep = tierIdx === 1 ? Math.PI / tier.length : 0
      let acc = 0
      tier.forEach(({ i, w }, slotIdx) => {
        const a = (acc + w / 2) / radius + halfStep
        acc += w + gap + extraGap
        const tierY = tierIdx === 0 ? 2.05 : -2.05
        list[i] = { a, w, baseY: tierY + Math.sin(slotIdx * 1.4 + tierIdx) * 0.28 }
      })
    })
    return { R: radius, items: list }
  }, [tex, twoTier, H, gap])

  useEffect(() => {
    document.body.style.cursor = hovered !== null ? 'pointer' : ''
    return () => { document.body.style.cursor = '' }
  }, [hovered])

  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime
    if (!galleryPaused) spinRef.current += dt * 0.065
    const targetRot = -scroll.t * Math.PI * 3.6 + spinRef.current + galleryOffset
    g.current.rotation.y = damp(g.current.rotation.y, targetRot, 2.6, dt)

    const inFocus = scroll.t > 0.38 && scroll.t < 0.72
    const targetScale = inFocus ? 1 : 0.88
    g.current.scale.setScalar(damp(g.current.scale.x, targetScale, 2.5, dt))

    items.forEach((it, i) => {
      const node = frameRefs.current[i]
      if (!node) return
      node.position.y = it.baseY + Math.sin(t * 0.85 + i * 0.9) * 0.18
      node.rotation.z = Math.sin(t * 0.55 + i * 0.7) * 0.03
      const s = hovered === i ? 1.08 : 1
      node.scale.x = damp(node.scale.x, s, 8, dt)
      node.scale.y = damp(node.scale.y, s, 8, dt)
    })
  })

  return (
    <group ref={g}>
      {items.map(({ a, w, baseY }, i) => {
        const isHovered = hovered === i
        return (
          <group
            key={config.photos[i]}
            ref={(el) => { frameRefs.current[i] = el }}
            position={[Math.sin(a) * R, baseY, Math.cos(a) * R]}
            rotation={[0, a + Math.PI, 0]}
            onPointerOver={(e) => {
              if (isBlockedTarget(e)) return
              e.stopPropagation()
              setHovered(i)
            }}
            onPointerOut={() => setHovered((curr) => (curr === i ? null : curr))}
            onClick={(e) => {
              if (isBlockedTarget(e)) return
              e.stopPropagation()
              onSelectPhoto?.(i)
            }}
          >
            <mesh position={[0, 0, -0.02]}>
              <planeGeometry args={[w + 0.2, H + 0.2]} />
              <meshBasicMaterial
                color={isHovered ? (isLight ? '#e8b95b' : '#ffe8a8') : (isLight ? '#c9963f' : '#d9b36a')}
                side={THREE.DoubleSide}
                fog={false}
              />
            </mesh>
            <mesh position={[0, 0, -0.03]} rotation={[0, Math.PI, 0]}>
              <planeGeometry args={[w, H]} />
              <meshBasicMaterial color={isLight ? '#f4e6dc' : '#121833'} fog={false} />
            </mesh>
            <mesh>
              <planeGeometry args={[w, H]} />
              <meshBasicMaterial map={tex[i]} toneMapped={false} fog={false} />
            </mesh>
          </group>
        )
      })}
    </group>
  )
}

// Camera glides with scroll and leans toward the pointer
function Rig() {
  useFrame(({ camera, pointer, clock }, dt) => {
    const t = scroll.t
    const time = clock.elapsedTime
    const targetZ = t < 0.16 ? 5.2 : t < 0.42 ? 4.1 : t < 0.7 ? 1.9 : t < 0.86 ? 3.8 : 5.3
    camera.position.z = damp(camera.position.z, targetZ, 2.5, dt)
    camera.position.x = damp(camera.position.x, pointer.x * 0.35 + Math.sin(time * 0.25) * 0.08, 3, dt)
    camera.position.y = damp(camera.position.y, pointer.y * 0.25 + Math.cos(time * 0.3) * 0.06, 3, dt)
    camera.lookAt(0, 0, 0)
  })
  return null
}

export default function Scene({ celebrate = false, theme = 'dark', galleryOffset = 0, galleryPaused = false, onSelectPhoto }) {
  const isLight = theme === 'light'
  const bg = isLight ? '#fdf8f3' : '#070b1a'
  const eventSource = typeof document !== 'undefined' ? document.body : undefined
  return (
    <div className="bg">
      <Canvas camera={{ position: [0, 0, 5.2], fov: 55 }} dpr={[1, 1.75]} eventSource={eventSource}>
        <color attach="background" args={[bg]} />
        <fog attach="fog" args={[bg, 12, 36]} />
        <ambientLight intensity={isLight ? 0.95 : 0.6} />
        <pointLight position={[3, 3, 4]} intensity={isLight ? 24 : 30} color="#ffd9a0" />
        <Environment resolution={256}>
          <Lightformer intensity={3} position={[0, 5, -5]} scale={[10, 4, 1]} color="#fff2d6" />
          <Lightformer intensity={2} position={[-6, 0, 3]} scale={[4, 6, 1]} rotation-y={Math.PI / 2} color="#ff7ba5" />
          <Lightformer intensity={2} position={[6, 0, 3]} scale={[4, 6, 1]} rotation-y={-Math.PI / 2} color="#6fe0d8" />
        </Environment>
        <Suspense fallback={null}>
          <Gallery
            galleryOffset={galleryOffset}
            galleryPaused={galleryPaused}
            isLight={isLight}
            onSelectPhoto={onSelectPhoto}
          />
        </Suspense>
        <Rings isLight={isLight} />
        <Hearts celebrate={celebrate} />
        <BigHeart celebrate={celebrate} />
        <Sparkles count={130} scale={[22, 12, 22]} size={3.2} speed={celebrate ? 0.9 : 0.42} color={isLight ? '#c88a2e' : '#f5d28a'} />
        <Sparkles count={70} scale={[18, 10, 18]} size={2.2} speed={0.3} color={isLight ? '#de4776' : '#ff8fab'} />
        <Rig />
      </Canvas>
    </div>
  )
}
