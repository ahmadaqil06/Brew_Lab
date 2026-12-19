let ctx: AudioContext | null = null

function ac() {
  if (!ctx) ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)()
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

/** Unlock audio on a user gesture (Start button) so later stage chimes are allowed */
export function unlockAudio() {
  try {
    ac()
  } catch {
    /* no audio */
  }
}

function tone(freq: number, start: number, dur: number, gain = 0.18) {
  const c = ac()
  const o = c.createOscillator()
  const g = c.createGain()
  o.type = 'sine'
  o.frequency.value = freq
  g.gain.setValueAtTime(0, c.currentTime + start)
  g.gain.linearRampToValueAtTime(gain, c.currentTime + start + 0.02)
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + start + dur)
  o.connect(g).connect(c.destination)
  o.start(c.currentTime + start)
  o.stop(c.currentTime + start + dur + 0.05)
}

/** Soft two-note chime for a stage change */
export function chime() {
  try {
    tone(784, 0, 0.5)
    tone(1175, 0.14, 0.7, 0.14)
  } catch {
    /* ignore */
  }
}

/** Very light tick used for the 3-2-1 countdown before the next stage */
export function tick() {
  try {
    tone(1400, 0, 0.08, 0.06)
  } catch {
    /* ignore */
  }
}

export function finishChime() {
  try {
    tone(660, 0, 0.5)
    tone(880, 0.18, 0.5)
    tone(1320, 0.36, 0.9, 0.12)
  } catch {
    /* ignore */
  }
}
