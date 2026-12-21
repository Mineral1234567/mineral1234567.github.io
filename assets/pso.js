'use strict';

// Deterministic random draws let readers replay a run with the same inputs.
function createSwarm({bounds, initial, evaluate, size, iterations, seed}) {
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  const swarm = Array.from({length: size}, (_, i) => {
    const position = initial(i, random);
    const velocity = bounds.map(([lo, hi]) => (hi - lo) * (random() - 0.5) * 0.006);
    return {position, velocity, best: position.slice(), cost: Infinity};
  });

  const history = [];
  let best;
  function score() {
    for (const particle of swarm) {
      const result = evaluate(particle.position);
      if (result.cost < particle.cost) {
        particle.cost = result.cost;
        particle.best = particle.position.slice();
      }
      if (!best || result.cost < best.cost) {
        best = {...result, position: particle.best.slice()};
      }
    }
    history.push(best);
  }

  function step() {
    const iteration = history.length - 1;
    if (iteration >= iterations) return;
    const inertia = 0.9 - 0.5 * iteration / Math.max(iterations - 1, 1);
    // Update all particles against the same global best before scoring this generation.
    for (const {position, velocity, best: personal} of swarm) {
      for (let j = 0; j < position.length; j++) {
        const [lo, hi] = bounds[j];
        const limit = (hi - lo) * 0.2;
        const v = inertia * velocity[j]
          + 1.5 * random() * (personal[j] - position[j])
          + 1.5 * random() * (best.position[j] - position[j]);
        velocity[j] = Math.max(-limit, Math.min(limit, v));
        const next = position[j] + velocity[j];
        position[j] = Math.max(lo, Math.min(hi, next));
        if (position[j] !== next) velocity[j] *= -0.5;
      }
    }
    score();
  }

  score();
  return {step, history, iterations};
}
// Ripple is in dB. The stopband term uses a linear field ratio.
function beamCost(stats) {
  return stats.ripple / 0.5 + 10 ** ((stats.stopPeak + 25) / 20);
}

function optimizeFlatTop(sector, size, iterations) {
  const {count, excitation, pattern} = arrayModel;
  const base = sector.weights;
  const bounds = Array.from({length: 2 * count}, (_, j) => j < count ? [0, 1] : [-Math.PI, Math.PI]);

  function initial(index, random) {
    // Particle zero preserves the full least-squares solution, including manual offsets.
    const spread = index ? 0.002 * 10 ** (1.5 * index / size) : 0;
    return bounds.map(([lo, hi], j) => {
      const center = j < count ? base[j].amplitude : 0;
      const shift = (hi - lo) * (random() * 2 - 1) * spread;
      return Math.max(lo, Math.min(hi, center + shift));
    });
  }

  function evaluate(position) {
    const weights = base.map((w, n) => excitation(position[n], w.phase + position[count + n]));
    const {stats} = pattern(weights, sector);
    return {cost: beamCost(stats), weights, stats};
  }

  return createSwarm({bounds, initial, evaluate, size, iterations, seed: 2026});
}
