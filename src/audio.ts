// An original pentatonic instrumental loop. Each note has a plucked attack
// and a quieter second harmonic. Scheduling against the audio clock avoids drift.
export async function startMusic(file: string | null, volume: number): Promise<() => void> {
  const level = Math.max(0, Math.min(1, volume))
  if (file) {
    const audio = new Audio(file)
    audio.volume = level
    audio.loop = true
    await audio.play()
    return () => { audio.pause(); audio.removeAttribute('src'); audio.load() }
  }
  const AudioEngine = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!AudioEngine) throw new Error('Audio unavailable')
  const ctx = new AudioEngine()
  try { await ctx.resume() } catch (error) { await ctx.close(); throw error }
  const gain = ctx.createGain()
  gain.gain.value = level * .40
  gain.connect(ctx.destination)
  const notes = [0, 7, 9, 7, 4, null, 2, 4, 7, 12, 9, null, 7, 4, 2, null, 0, 4, 2, 0, -5, null, 0, null]
  let step = 0, when = ctx.currentTime + .06
  function pluck(frequency: number, start: number, strength: number, decay: number) {
    const oscillator = ctx.createOscillator(), envelope = ctx.createGain()
    oscillator.frequency.value = frequency
    envelope.gain.setValueAtTime(.0001, start)
    envelope.gain.exponentialRampToValueAtTime(strength, start + .026)
    envelope.gain.exponentialRampToValueAtTime(.0001, start + decay)
    oscillator.connect(envelope).connect(gain)
    oscillator.start(start)
    oscillator.stop(start + decay + .03)
    oscillator.onended = () => { oscillator.disconnect(); envelope.disconnect() }
  }
  function schedule() {
    while (when < ctx.currentTime + .55) {
      const note = notes[step % notes.length]
      if (note !== null) {
        const hz = 293.665 * 2 ** (note / 12)
        pluck(hz, when, .46, 1.45); pluck(hz * 2.001, when + .008, .14, .76)
      }
      if (step % 4 === 0) pluck(step % 8 ? 110 : 146.83, when, .18, 2.1)
      step++; when += .40
    }
  }
  schedule()
  const timer = window.setInterval(schedule, 220)
  return () => { clearInterval(timer); gain.disconnect(); void ctx.close() }
}
