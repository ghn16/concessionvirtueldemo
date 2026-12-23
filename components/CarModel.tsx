'use client'
import { useGLTF } from '@react-three/drei'
import { useFrame, ThreeEvent } from '@react-three/fiber'
import { useEffect, useMemo } from 'react'
import { MathUtils, Material, Mesh, MeshStandardMaterial, Object3D } from 'three'

export type OpenState = { portes: boolean; coffre: boolean; capot: boolean }

export const MODEL = '/models/voiture.glb'
const DRACO = '/draco/'

// Vitres légères : bien plus rapides que la transmission d'origine
const vitre = new MeshStandardMaterial({ color: '#8fb4c8', metalness: 0.4, roughness: 0.05, transparent: true, opacity: 0.22, depthWrite: false })

export default function CarModel({ finition, open, phares, onSelect }: {
  finition: number
  open: OpenState
  phares: boolean
  onSelect: (e: ThreeEvent<MouseEvent>) => void
}) {
  const { scene, parser } = useGLTF(MODEL, DRACO)

  // Copie indépendante par voiture (la géométrie reste partagée)
  const { model, parts, lamps } = useMemo(() => {
    const model = scene.clone(true)
    const lamps: MeshStandardMaterial[] = []
    model.traverse((o: Object3D) => {
      const mesh = o as Mesh
      if (!mesh.isMesh) return
      const mat = mesh.material as MeshStandardMaterial
      if (mat.name === 'Glass') mesh.material = vitre
      if (mat.name === 'Headlight') {
        const copy = mat.clone()
        mesh.material = copy
        lamps.push(copy)
      }
    })
    const get = (n: string) => model.getObjectByName(n)
    return {
      model,
      lamps,
      parts: {
        porteG: get('BodyDoorLColor1'),
        porteD: get('BodyDoorRColor1'),
        capot: get('BodyHood'),
        coffre: get('BodyRearPanelsColor1'),
      },
    }
  }, [scene])

  // Peinture : variantes de matériaux incluses dans le modèle
  useEffect(() => {
    model.traverse((o) => {
      const mesh = o as Mesh
      const ext = mesh.userData.gltfExtensions?.KHR_materials_variants
      const map = ext?.mappings.find((m: { variants: number[] }) => m.variants.includes(finition))
      if (map) parser.getDependency('material', map.material).then((m: Material) => (mesh.material = m))
    })
  }, [model, parser, finition])

  useFrame((_, dt) => {
    const turn = (o: Object3D | undefined, axis: 'x' | 'z', to: number) => {
      if (o) o.rotation[axis] = MathUtils.damp(o.rotation[axis], to, 3.5, dt)
    }
    turn(parts.porteG, 'z', open.portes ? -1.05 : 0)
    turn(parts.porteD, 'z', open.portes ? 1.05 : 0)
    turn(parts.capot, 'x', open.capot ? 0.75 : 0)
    turn(parts.coffre, 'x', open.coffre ? -0.8 : 0)
    for (const l of lamps) {
      l.emissive.set('#fff4d6')
      l.emissiveIntensity = MathUtils.damp(l.emissiveIntensity, phares ? 6 : 0, 5, dt)
    }
  })

  return (
    <>
      <primitive object={model} />
      {/* Zone de clic simple : évite de tester des milliers de triangles */}
      <mesh position={[0, 0.7, 0]} onClick={onSelect}>
        <boxGeometry args={[2.3, 1.4, 4.6]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </>
  )
}

useGLTF.preload(MODEL, DRACO)
