// Ideal, half-wavelength linear array. All public angles use degrees.
const arrayModel = (() => {
  const count = 17;
  const center = (count - 1) / 2;
  const rad = Math.PI / 180;
  const step = 0.05;
  const angles = Array.from({length: Math.round(180 / step) + 1}, (_, i) => i * step - 90);

  // Reuse the far-field phase factors as the excitation changes.
  let basis;
  function phaseFactors(angle) {
    const phase = Math.PI * Math.sin(angle * rad);
    const re = new Float64Array(count);
    const im = new Float64Array(count);
    for (let n = 0; n < count; n++) {
      re[n] = Math.cos((n - center) * phase);
      im[n] = Math.sin((n - center) * phase);
    }
    return {re, im};
  }

  function excitation(amplitude, phase) {
    return {amplitude, phase, re: amplitude * Math.cos(phase), im: amplitude * Math.sin(phase)};
  }

  function aperture(target, edge, offsets) {
    const gradient = -Math.PI * Math.sin(target * rad);
    return Array.from({ length: count }, (_, n) => {
      const hann = Math.sin(Math.PI * n / (count - 1)) ** 2;
      const amplitude = edge + (1 - edge) * hann;
      const phase = (n - center) * gradient + offsets[n] * rad;
      return excitation(amplitude, phase);
    });
  }

  // Fit a real cosine series on half of the symmetric spatial-frequency interval.
  // The normal matrix is positive definite (the basis is independent on each band).
  function solveSymmetric(matrix, rhs) {
    const n = rhs.length;
    const lower = Array.from({length:n}, () => new Float64Array(n));
    for (let i = 0; i < n; i++) {
      for (let j = 0; j <= i; j++) {
        let term = matrix[i][j];
        for (let k = 0; k < j; k++) term -= lower[i][k] * lower[j][k];
        lower[i][j] = i === j ? Math.sqrt(term) : term / lower[j][j];
      }
    }
    const result = rhs.slice();
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < i; j++) result[i] -= lower[i][j] * result[j];
      result[i] /= lower[i][i];
    }
    for (let i = n - 1; i >= 0; i--) {
      for (let j = i + 1; j < n; j++) result[i] -= lower[j][i] * result[j];
      result[i] /= lower[i][i];
    }
    return result;
  }

  const transition = 0.2;
  const passWeight = 5;

  function flatTop(target, span, offsets) {
    const left = target - span / 2;
    const right = target + span / 2;
    const low = Math.sin(left * rad);
    const high = Math.sin(right * rad);
    const mid = (low + high) / 2;
    const pass = (high - low) / 2;
    const stop = pass + transition;

    // Integral of cos(πkv) on [0, end], where v = u - mid and u = sin θ.
    function integral(k, end) {
      return k === 0 ? end : Math.sin(Math.PI * k * end) / (Math.PI * k);
    }
    function weighted(k) {
      return passWeight * integral(k, pass) + integral(k, 1) - integral(k, stop);
    }
    const orders = Array.from({length:center + 1}, (_, i) => i);
    const matrix = orders.map(i => orders.map(j => (weighted(i-j) + weighted(i+j)) / 2));
    const rhs = orders.map(i => passWeight * integral(i, pass));
    const coefficients = solveSymmetric(matrix, rhs);

    // Each nonzero cosine order corresponds to a pair of equal excitations.
    const taps = coefficients.map((c, i) => i === 0 ? c : c / 2);
    const scale = Math.max(...taps.map(Math.abs));
    const weights = Array.from({length:count}, (_, n) => {
      const m = n - center;
      const tap = taps[Math.abs(m)];
      const angle = -Math.PI * m * mid + (tap < 0 ? Math.PI : 0) + offsets[n] * rad;
      return excitation(Math.abs(tap) / scale, angle);
    });
    return {weights, left, right, stopLow: low - transition, stopHigh: high + transition};
  }

  function sectorStats(db, sector) {
    let min = Infinity, max = -Infinity, stopPeak = -Infinity;
    for (let i = 0; i < angles.length; i++) {
      const angle = angles[i];
      if (angle >= sector.left && angle <= sector.right) {
        min = Math.min(min, db[i]);
        max = Math.max(max, db[i]);
      }
      const u = Math.sin(angle * rad);
      if (u <= sector.stopLow || u >= sector.stopHigh) stopPeak = Math.max(stopPeak, db[i]);
    }
    return {ripple: max - min, stopPeak, min};
  }

  function pattern(weights, sector = null) {
    basis ??= angles.map(phaseFactors);
    let peak = 0;
    const power = new Float64Array(angles.length);
    for (let k = 0; k < angles.length; k++) {
      const {re, im} = basis[k];
      let x = 0, y = 0;
      for (let n = 0; n < count; n++) {
        x += weights[n].re * re[n] - weights[n].im * im[n];
        y += weights[n].re * im[n] + weights[n].im * re[n];
      }
      power[k] = x * x + y * y;
      if (power[k] > power[peak]) peak = k;
    }
    const db = power.map(p => 10 * Math.log10(Math.max(1e-15, p / power[peak])));
    const stats = sector ? sectorStats(db, sector) : null;
    // Measure the connected half-power region that contains the target sector.
    const origin = sector ? Math.round(((sector.left + sector.right) / 2 + 90) / step) : peak;
    const half = power[peak] / 2;
    function crossing(direction) {
      let i = origin;
      while (power[i] > half) i += direction;
      if (i < 0 || i >= power.length) return null;
      const previous = i - direction;
      const fraction = (power[previous] - half) / (power[previous] - power[i]);
      return angles[previous] + direction * step * fraction;
    }
    if (sector && stats.min < 10 * Math.log10(0.5)) {
      return {db, sector, stats, width: null};
    }
    const left = crossing(-1);
    const right = crossing(1);
    const width = left === null || right === null ? null : right - left;

    if (sector) return {db, sector, stats, width};

    // Treat the first local minimum on either side as the main-lobe boundary.
    let side = -Infinity;
    for (const direction of [-1, 1]) {
      let i = peak;
      while (power[i + direction] <= power[i]) i += direction;
      for (i += direction; i >= 0 && i < db.length; i += direction) {
        side = Math.max(side, db[i]);
      }
    }
    return {db, angle: angles[peak], width, side: Number.isFinite(side) ? side : null};
  }

  return {count, angles, step, excitation, aperture, flatTop, pattern};
})();
