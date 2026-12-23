export type Car = {
  id: string
  nom: string
  annee: number
  prix: number // FCFA
  moteur: string
  boite: string
  finition: 0 | 1 | 2 // peinture : 0 rouge carmin, 1 nacré, 2 graphite
  position: [number, number, number]
  rotation: number // radians
}

// Véhicules fictifs (même modèle 3D, trois finitions)
export const CARS: Car[] = [
  { id: 'atlas', nom: 'Atlas GT', annee: 2025, prix: 18500000, moteur: '2.0 L essence', boite: 'Automatique', finition: 0, position: [-6.5, 0, -3], rotation: 0.6 },
  { id: 'sahel', nom: 'Sahel X', annee: 2026, prix: 24900000, moteur: '2.4 L essence', boite: 'Automatique', finition: 1, position: [0, 0, -5.5], rotation: -0.45 },
  { id: 'ebene', nom: 'Ébène S', annee: 2024, prix: 14200000, moteur: '1.6 L essence', boite: 'Manuelle', finition: 2, position: [6.5, 0, -3], rotation: -0.6 },
]

export const WHATSAPP = '2290100000000' // à remplacer par ton numéro
