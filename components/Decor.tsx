'use client'
import { MeshReflectorMaterial } from '@react-three/drei'
import { ThreeEvent } from '@react-three/fiber'
import { useMemo } from 'react'
import { AdditiveBlending, CanvasTexture, DoubleSide, SRGBColorSpace } from 'three'
import { CARS } from '@/lib/cars'

type V3 = [number, number, number]

function Block({ p, s, c, m = 0.2, r = 0.7 }: { p: V3; s: V3; c: string; m?: number; r?: number }) {
  return (
    <mesh position={p} onClick={(e) => e.stopPropagation()}>
      <boxGeometry args={s} />
      <meshStandardMaterial color={c} metalness={m} roughness={r} />
    </mesh>
  )
}

function Neon({ p, s, c = '#ffffff' }: { p: V3; s: V3; c?: string }) {
  return (
    <mesh position={p}>
      <boxGeometry args={s} />
      <meshBasicMaterial color={c} toneMapped={false} />
    </mesh>
  )
}

function useTexture2D(w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  return useMemo(() => {
    const c = document.createElement('canvas')
    c.width = w
    c.height = h
    draw(c.getContext('2d')!)
    const t = new CanvasTexture(c)
    t.colorSpace = SRGBColorSpace
    return t
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
}

export default function Decor({ onWalk, haute }: { onWalk: (e: ThreeEvent<MouseEvent>) => void; haute: boolean }) {
  const enseigne = useTexture2D(1024, 192, (ctx) => {
    ctx.fillStyle = '#fbbf24'
    ctx.font = 'bold 100px sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.shadowColor = '#f59e0b'
    ctx.shadowBlur = 28
    ctx.fillText('AUTO PRESTIGE', 512, 100)
  })
  // Faisceau de projecteur : dégradé du haut vers le bas
  const faisceau = useTexture2D(4, 128, (ctx) => {
    const g = ctx.createLinearGradient(0, 0, 0, 128)
    g.addColorStop(0, 'rgba(255,240,210,0.16)')
    g.addColorStop(1, 'rgba(255,240,210,0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 4, 128)
  })

  return (
    <group>
      {/* Sol : cliquer pour marcher */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} onClick={onWalk}>
        <planeGeometry args={[26, 24]} />
        {haute ? (
          <MeshReflectorMaterial resolution={512} blur={[300, 80]} mixBlur={1} mixStrength={6} mirror={0.6} color="#1b1d24" metalness={0.5} roughness={0.7} />
        ) : (
          <meshStandardMaterial color="#23262f" metalness={0.6} roughness={0.35} />
        )}
      </mesh>

      {/* Murs et plafond */}
      <Block p={[0, 3, -12]} s={[26, 6, 0.2]} c="#171a22" />
      <Block p={[-13, 3, 0]} s={[0.2, 6, 24]} c="#14161d" />
      <Block p={[13, 3, 0]} s={[0.2, 6, 24]} c="#14161d" />
      <Block p={[0, 3, 12]} s={[26, 6, 0.2]} c="#10131a" />
      <Block p={[0, 6, 0]} s={[26, 0.1, 24]} c="#0b0d12" />

      {/* Lames décoratives au fond */}
      {Array.from({ length: 21 }, (_, i) => -12 + i * 1.2).map((x) => (
        <Block key={x} p={[x, 3, -11.8]} s={[0.12, 6, 0.15]} c="#2b2f3a" m={0.8} r={0.3} />
      ))}

      {/* Néons */}
      {[-12.85, 12.85].map((x) => (
        <group key={x}>
          <Neon p={[x, 0.15, 0]} s={[0.05, 0.05, 23]} c="#fbbf24" />
          <Neon p={[x, 4.6, 0]} s={[0.05, 0.05, 23]} c="#38bdf8" />
        </group>
      ))}
      <Neon p={[0, 0.15, -11.7]} s={[25, 0.05, 0.05]} c="#fbbf24" />
      {[-6.5, 0, 6.5].map((x) => <Neon key={x} p={[x, 5.9, 2]} s={[0.15, 0.04, 14]} />)}

      {/* Vue sur la ville, de nuit, côté entrée */}
      {Array.from({ length: 40 }, (_, i) => (
        <Neon key={i} p={[-11 + ((i * 7.3) % 22), 1 + ((i * 1.7) % 3.6), 11.85]} s={[0.12, 0.18, 0.02]} c={i % 3 ? '#fde68a' : '#7dd3fc'} />
      ))}

      {/* Podiums, anneaux et faisceaux */}
      {CARS.map((c) => (
        <group key={c.id} position={[c.position[0], 0, c.position[2]]}>
          <mesh position={[0, 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[2.85, 2.95, 64]} />
            <meshBasicMaterial color="#fbbf24" toneMapped={false} />
          </mesh>
          <mesh position={[0, 3.2, 0]}>
            <cylinderGeometry args={[0.35, 2.7, 5.4, 32, 1, true]} />
            <meshBasicMaterial map={faisceau} transparent blending={AdditiveBlending} depthWrite={false} side={DoubleSide} toneMapped={false} />
          </mesh>
        </group>
      ))}

      {/* Accueil */}
      <Block p={[-10, 0.55, 5]} s={[1, 1.1, 3]} c="#111827" m={0.7} r={0.25} />
      <Neon p={[-9.48, 0.9, 5]} s={[0.02, 0.05, 2.8]} c="#fbbf24" />
      <Block p={[-10.2, 1.35, 4.6]} s={[0.06, 0.35, 0.55]} c="#09090b" />

      {/* Salon d'attente */}
      <Block p={[10.3, 0.3, 5]} s={[1.1, 0.4, 3]} c="#7c4a2d" r={0.6} />
      <Block p={[10.8, 0.75, 5]} s={[0.25, 0.7, 3]} c="#7c4a2d" r={0.6} />
      <Block p={[8.6, 0.35, 5]} s={[0.9, 0.08, 1.4]} c="#d6d3d1" m={0.8} r={0.2} />

      <mesh position={[0, 4.5, -11.65]}>
        <planeGeometry args={[9, 1.7]} />
        <meshBasicMaterial map={enseigne} transparent toneMapped={false} />
      </mesh>
    </group>
  )
}
