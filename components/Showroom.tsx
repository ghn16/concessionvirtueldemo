'use client'
import { Canvas, ThreeEvent } from '@react-three/fiber'
import { CameraControls, ContactShadows, Environment, Lightformer, useProgress } from '@react-three/drei'
import type CameraControlsImpl from 'camera-controls'
import { Suspense, useCallback, useEffect, useState } from 'react'
import { Vector3 } from 'three'
import { clac, moteur, setAmbiance } from '@/lib/sound'
import { CARS, WHATSAPP, type Car } from '@/lib/cars'
import CarModel, { type OpenState } from './CarModel'
import Decor from './Decor'

type Mode = 'visite' | 'voiture' | 'interieur'
const FERME: OpenState = { portes: false, coffre: false, capot: false }
// Position des yeux du conducteur, dans le repère de la voiture
const VOLANT = { x: 0, y: 1.05, z: 0.2 }

// Convertit un point local de la voiture en point du hall
function world(car: Car, x: number, y: number, z: number) {
  return new Vector3(x, y, z).applyAxisAngle(new Vector3(0, 1, 0), car.rotation).add(new Vector3(...car.position))
}

function Chargement() {
  const { progress, active } = useProgress()
  if (!active && progress === 100) return null
  return (
    <div className="loader">
      <strong>AUTO PRESTIGE</strong>
      <div className="track"><div style={{ width: `${progress}%` }} /></div>
    </div>
  )
}

export default function Showroom() {
  const [entre, setEntre] = useState(false)
  const [son, setSon] = useState(true)
  const [haute, setHaute] = useState(false)
  const [allume, setAllume] = useState<string | null>(null)
  const [controls, setControls] = useState<CameraControlsImpl | null>(null)
  const [mode, setMode] = useState<Mode>('visite')
  const [car, setCar] = useState<Car | null>(null)
  const [open, setOpen] = useState<OpenState>(FERME)

  const limits = (min: number, max: number) => {
    if (!controls) return
    controls.minDistance = min
    controls.maxDistance = max
  }

  const accueil = () => {
    setMode('visite')
    setCar(null)
    setOpen(FERME)
    setAllume(null)
    limits(0.01, 0.01)
    controls?.setLookAt(0, 1.7, 8, 0, 1.699, 7.99, true)
  }

  const voir = (c: Car) => {
    setMode('voiture')
    if (c.id !== car?.id) {
      setOpen(FERME)
      setAllume(null)
    }
    setCar(c)
    // Sur un écran vertical : on recule et on remonte la voiture au-dessus de la fiche
    const mobile = window.innerWidth < window.innerHeight
    limits(3.5, mobile ? 14 : 7.5)
    const eye = mobile ? world(c, 7.6, 3.4, 6) : world(c, 4.6, 2.3, 3.6)
    controls?.setLookAt(eye.x, eye.y, eye.z, c.position[0], mobile ? -0.8 : 0.8, c.position[2], true)
  }

  const interieur = () => {
    if (!car) return
    setMode('interieur')
    limits(0.01, 0.01)
    const eye = world(car, VOLANT.x, VOLANT.y, VOLANT.z)
    const look = world(car, VOLANT.x, VOLANT.y - 0.003, VOLANT.z + 0.01)
    controls?.setLookAt(eye.x, eye.y, eye.z, look.x, look.y, look.z, true)
  }

  const walk = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation()
    if (mode !== 'visite' || e.delta > 5) return // glissement ou vue voiture
    const x = Math.max(-12, Math.min(12, e.point.x))
    const z = Math.max(-10, Math.min(10, e.point.z))
    controls?.moveTo(x, 1.7, z, true)
  }

  // Position de départ dès que les contrôles existent
  const setup = useCallback((c: CameraControlsImpl | null) => {
    if (!c) return
    c.minDistance = c.maxDistance = 0.01
    c.smoothTime = 0.5
    c.setLookAt(0, 3.2, 10.5, 0, 3.197, 10.49, false)
    setControls(c)
  }, [])

  const toggle = (k: keyof OpenState) => {
    if (son) clac()
    setOpen((o) => ({ ...o, [k]: !o[k] }))
  }

  const entrer = () => {
    setEntre(true)
    if (son) setAmbiance(true)
    if (controls) controls.smoothTime = 1.1 // arrivée cinématique
    controls?.setLookAt(0, 1.7, 8, 0, 1.699, 7.99, true)
    setTimeout(() => controls && (controls.smoothTime = 0.4), 3000)
  }

  const basculerSon = () => {
    setSon(!son)
    setAmbiance(!son)
  }

  const demarrer = () => {
    if (!car) return
    if (allume !== car.id && son) moteur()
    setAllume(allume === car.id ? null : car.id)
  }

  // Marcher au clavier (ZQSD, WASD ou flèches)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!controls || mode !== 'visite') return
      const k = e.key.toLowerCase()
      const avant = ['z', 'w', 'arrowup'].includes(k) ? 1 : ['s', 'arrowdown'].includes(k) ? -1 : 0
      const cote = ['d', 'arrowright'].includes(k) ? 1 : ['q', 'a', 'arrowleft'].includes(k) ? -1 : 0
      if (!avant && !cote) return
      const a = controls.azimuthAngle
      const p = controls.getTarget(new Vector3())
      const x = p.x + (-Math.sin(a) * avant + Math.cos(a) * cote) * 0.6
      const z = p.z + (-Math.cos(a) * avant - Math.sin(a) * cote) * 0.6
      controls.moveTo(Math.max(-12, Math.min(12, x)), 1.7, Math.max(-11, Math.min(11, z)), true)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [controls, mode])

  return (
    <main className="app">
      <Canvas camera={{ position: [0, 3.2, 10.5], fov: 62, near: 0.05 }} dpr={haute ? [1, 1.75] : 1}>
        <color attach="background" args={['#07080c']} />
        <fog attach="fog" args={['#07080c', 16, 38]} />
        <ambientLight intensity={0.35} />
        <directionalLight position={[4, 8, 6]} intensity={0.9} />
        <Environment resolution={128}>
          <Lightformer intensity={3} position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[14, 3, 1]} />
          <Lightformer intensity={1.5} position={[-8, 3, 0]} rotation-y={Math.PI / 2} scale={[14, 1, 1]} color="#bae6fd" />
          <Lightformer intensity={1.5} position={[8, 3, 0]} rotation-y={-Math.PI / 2} scale={[14, 1, 1]} color="#fde68a" />
          <Lightformer intensity={1} position={[0, 2, 9]} scale={[16, 3, 1]} />
        </Environment>

        <Suspense fallback={null}>
          <Decor onWalk={walk} haute={haute} />
          {CARS.map((c) => (
            <group key={c.id} position={c.position} rotation={[0, c.rotation, 0]}>
              <CarModel
                finition={c.finition}
                open={car?.id === c.id ? open : FERME}
                phares={allume === c.id}
                onSelect={(e) => {
                  e.stopPropagation()
                  if (e.delta <= 5 && mode === 'visite') voir(c)
                }}
              />
              <ContactShadows position={[0, 0.012, 0]} scale={7} blur={2.2} opacity={0.75} far={2} resolution={256} frames={1} />
            </group>
          ))}
        </Suspense>

        <CameraControls
          ref={setup}
          truckSpeed={0}
          maxPolarAngle={mode === 'voiture' ? 1.5 : Math.PI - 0.3}
          azimuthRotateSpeed={mode === 'voiture' ? 1 : -0.35}
          polarRotateSpeed={mode === 'voiture' ? 1 : -0.35}
        />
      </Canvas>

      <Chargement />
      {!entre && (
        <div className="intro">
          <h1>AUTO PRESTIGE</h1>
          <p>Showroom virtuel</p>
          <button onClick={entrer} disabled={!controls}>Entrer dans la concession</button>
        </div>
      )}

      <div className="tools">
        <button onClick={basculerSon}>{son ? 'Son : oui' : 'Son : non'}</button>
        <button onClick={() => setHaute(!haute)}>{haute ? 'Qualité : haute' : 'Qualité : éco'}</button>
      </div>

      <header className="bar top">
        <strong>Auto Prestige</strong>
        <span>{mode === 'visite' ? 'Glisse pour regarder · clique au sol ou ZQSD pour avancer' : 'Glisse pour regarder autour'}</span>
      </header>

      {car && (
        <aside className="card">
          <h2>{car.nom}</h2>
          <p>{car.annee} · {car.moteur} · {car.boite}</p>
          <p className="price">{car.prix.toLocaleString('fr-FR')} FCFA</p>
          <div className="actions">
            <button onClick={() => toggle('portes')}>{open.portes ? 'Fermer' : 'Ouvrir'} les portières</button>
            <button onClick={() => toggle('coffre')}>{open.coffre ? 'Fermer' : 'Ouvrir'} le coffre</button>
            <button onClick={() => toggle('capot')}>{open.capot ? 'Fermer' : 'Ouvrir'} le capot</button>
            {mode === 'interieur'
              ? <button onClick={() => voir(car)}>Sortir du véhicule</button>
              : <button onClick={interieur}>S’asseoir au volant</button>}
            <button onClick={demarrer}>{allume === car.id ? 'Éteindre' : 'Démarrer le moteur'}</button>
          </div>
          <a
            className="cta"
            target="_blank"
            rel="noreferrer"
            href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(`Bonjour, je souhaite essayer la ${car.nom}.`)}`}
          >
            Réserver un essai
          </a>
        </aside>
      )}

      <nav className="bar bottom">
        <button onClick={accueil}>Entrée</button>
        {CARS.map((c) => (
          <button key={c.id} className={car?.id === c.id ? 'active' : ''} onClick={() => voir(c)}>{c.nom}</button>
        ))}
      </nav>
      <a className="credit" href="/models/CREDITS.txt" target="_blank">3D : Car Concept, CC BY 4.0</a>
    </main>
  )
}
