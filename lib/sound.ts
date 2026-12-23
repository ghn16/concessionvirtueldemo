// Sons générés par le navigateur : aucun fichier audio nécessaire
let ctx: AudioContext | null = null
let ambiance: GainNode | null = null

function audio() {
  ctx ??= new AudioContext()
  void ctx.resume()
  return ctx
}

export function setAmbiance(on: boolean) {
  const a = audio()
  if (!ambiance) {
    ambiance = a.createGain()
    ambiance.gain.value = 0
    const filter = a.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 700
    ambiance.connect(filter).connect(a.destination)
    // nappe douce (accord)
    for (const f of [110, 164.81, 220.5, 277.18]) {
      const o = a.createOscillator()
      o.type = 'triangle'
      o.frequency.value = f
      o.connect(ambiance)
      o.start()
    }
  }
  ambiance.gain.setTargetAtTime(on ? 0.025 : 0, a.currentTime, 0.6)
}

function tone(type: OscillatorType, freqs: [number, number][], volume: number, duree: number) {
  const a = audio()
  const t = a.currentTime
  const o = a.createOscillator()
  const g = a.createGain()
  const f = a.createBiquadFilter()
  o.type = type
  f.type = 'lowpass'
  f.frequency.value = 500
  o.frequency.setValueAtTime(freqs[0][1], t)
  for (const [at, hz] of freqs) o.frequency.linearRampToValueAtTime(hz, t + at)
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(volume, t + 0.03)
  g.gain.exponentialRampToValueAtTime(0.0001, t + duree)
  o.connect(f).connect(g).connect(a.destination)
  o.start(t)
  o.stop(t + duree)
}

export const clac = () => tone('square', [[0, 140], [0.12, 50]], 0.18, 0.18)
export const moteur = () => tone('sawtooth', [[0, 30], [0.5, 45], [0.9, 130], [1.6, 55], [3, 48]], 0.35, 3.2)
