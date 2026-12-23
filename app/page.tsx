'use client'
import dynamic from 'next/dynamic'

const Showroom = dynamic(() => import('@/components/Showroom'), {
  ssr: false,
  loading: () => <p style={{ padding: 24 }}>Ouverture du showroom…</p>,
})

export default function Page() {
  return <Showroom />
}
