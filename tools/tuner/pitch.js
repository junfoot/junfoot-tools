'use strict'

// Keep the same Richter positions and signed key shifts as the original menu.
const Pitchline = (() => {
  const names = 'C C♯ D D♯ E F F♯ G G♯ A A♯ B'.split(' ')
  const holes = [[4, 14, 1], [1, 2, 1], [2, 7, 2], [3, 11, 3],
                 [6, 21, 1], [8, 28, 1], [9, 31, 1], [10, 36, 2]]
  const hz = (midi, a4 = 440) => a4 * 2 ** ((midi - 69) / 12)
  const note = midi => names[midi % 12] + (Math.floor(midi / 12) - 1)
  const nearest = (f, a4 = 440) => Math.round(69 + 12 * Math.log2(f / a4))
  const cents = (f, target) => 1200 * Math.log2(f / target)
  const minHz = 45, maxHz = 3600 // F♯ 10 blow at A4 = 466 Hz is about 3135 Hz.
  const windowSize = rate => Math.min(32768, 2 ** Math.ceil(Math.log2(rate / 16)))

  // YIN cumulative mean normalized difference, followed by fractional-lag refinement.
  // Reuse scratch buffers and decimate high-rate devices before the quadratic scan.
  function detector(sampleCount, sampleRate) {
    // On low-rate inputs the highest notes have only 2–6 samples per cycle.
    // Interpolate with a windowed sinc before the integer-lag search so that
    // the first trough is not mistaken for a much stronger octave below it.
    if (sampleRate >= 8000 && sampleRate < 32000) {
      const factor = Math.ceil(32000 / sampleRate), radius = 12
      const expanded = new Float32Array((sampleCount - 2 * radius) * factor)
      const evaluate = detector(expanded.length, sampleRate * factor)
      const phases = Array.from({length:factor}, (_, k) =>
        Float32Array.from({length:2 * radius}, (_, tap) => {
          const x = Math.PI * (tap - radius + 1 - k / factor)
          return x ? Math.sin(x) / x * (0.5 + 0.5 * Math.cos(x / radius)) : 1
        }))
      return input => {
        let j = 0
        for (let i = 0; i < sampleCount - 2 * radius; i++) {
          for (const weights of phases) {
            let value = 0
            for (let a = 0; a < weights.length; a++) value += weights[a] * input[i + a]
            expanded[j++] = value
          }
        }
        return evaluate(expanded)
      }
    }
    const stride = Math.max(1, Math.floor(sampleRate / 40000))
    const rate = sampleRate / stride
    const samples = new Float32Array(Math.floor(sampleCount / stride))
    const size = Math.floor(samples.length / 2)
    const limit = Math.min(size - 1, Math.ceil(rate / minHz) + 2)
    const difference = new Float64Array(limit + 1)

    function estimate(input) {
      let sum = 0, energy = 0
      for (let j = 0, i = 0; j < samples.length; j++) {
        let value = 0
        for (let n = 0; n < stride; n++) value += input[i++]
        value /= stride
        samples[j] = value
        sum += value
        energy += value * value
      }
      if (energy / samples.length - (sum / samples.length) ** 2 < 0.000002) return 0

      // Search from the shortest period; never skip a strong high note to accept its octave.
      let accumulated = 0, best = Infinity, lag = 0
      for (let k = 1; k <= limit; k++) {
        let diff = 0
        for (let j = 0; j < size; j++) {
          const x = samples[j] - samples[j + k]
          diff += x * x
        }
        difference[k] = diff
        accumulated += diff
        const normalized = diff * k / (accumulated || 1)
        if (normalized < 0.14 && normalized < best) {
          lag = k
          best = normalized
        } else if (lag && normalized > 0.14) break
      }
      if (lag < 3 || lag >= limit) return 0
      const left = difference[lag - 1], here = difference[lag], right = difference[lag + 1]
      const offset = (left - right) / (2 * (left + right - 2 * here) || 1)
      let period = lag + Math.max(-0.5, Math.min(0.5, offset))
      if (rate / period > Math.min(maxHz, rate / 5)) return 0

      // A dominant second harmonic can look periodic every half cycle.
      // Only accept a longer period if its interpolated residual is substantially lower.
      const error = gap => {
        const integral = Math.floor(gap), frac = gap - integral
        let residual = 0
        for (let j = 0; j < size; j++) {
          const at = j + integral
          const delta = samples[j] - (samples[at] + (samples[at + 1] - samples[at]) * frac)
          residual += delta * delta
        }
        return residual / size
      }
      if (2 * period < limit && best > 0.002) {
        const base = error(period)
        if (base > 0.01 * energy / samples.length && error(period * 2) < base * 0.35) period *= 2
      }

      // Average over a small fraction of a cycle to suppress input noise. Comparing
      // several cycles improves sub-sample precision for high-frequency presets.
      const smooth = Math.max(1, Math.floor(period / 12))
      if (smooth > 1) {
        let running = 0
        for (let i = 0; i < smooth; i++) running += samples[i]
        for (let j = 0; j < samples.length - smooth; j++) {
          const next = running + samples[j + smooth] - samples[j]
          samples[j] = running / smooth
          running = next
        }
      }
      const count = size - smooth
      const distance = gap => {
        let sum = 0
        for (let j = 0; j < count; j++) {
          const d = samples[j] - samples[j + gap]
          sum += d * d
        }
        return sum
      }
      for (let cycles = 1; period * cycles < size - 2; cycles *= 2) {
        const guess = Math.round(cycles * period)
        const step = Math.max(1, Math.floor(period / 32))
        if (guess + step >= size) break
        const a = distance(guess - step), b = distance(guess), c = distance(guess + step)
        const curvature = a + c - 2 * b
        if (curvature <= 0) break
        const shift = (a - c) / (2 * curvature)
        if (Math.abs(shift) > 1) break
        period = (guess + step * shift) / cycles
      }
      const f = rate / period
      return Number.isFinite(f) && f >= minHz && f <= maxHz ? f : 0
    }
    return estimate
  }

  return { names, holes, hz, nearest, note, cents, windowSize, detector, minHz, maxHz }
})()

if (typeof module !== 'undefined' && module.exports) module.exports = Pitchline


