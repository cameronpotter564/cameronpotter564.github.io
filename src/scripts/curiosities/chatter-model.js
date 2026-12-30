// The physics behind the chatter page: one tool that can bounce in one
// direction, with an example natural frequency and number of teeth.
export const NATURAL_FREQUENCY = 1500; // Hz
export const TEETH = 3;
const DAMPING = 0.03;

// How strongly the tool responds at frequency r (1 = natural frequency).
function response(r) {
  const a = 1 - r * r;
  const b = 2 * DAMPING * r;
  const d = a * a + b * b;
  return { re: a / d, im: -b / d };
}

const deepestSafe = 2 * DAMPING * (1 + DAMPING); // bottom of every lobe

// Deepest stable cut at a spindle speed, where 1 = safe at any speed.
export function limit(rpm) {
  let lowest = Infinity;
  for (let lobe = 0; lobe < 40; lobe++) {
    const speedAt = (r) => {
      const g = response(r);
      const phase = 2 * Math.PI - 2 * Math.atan(g.re / g.im);
      return (60 * NATURAL_FREQUENCY * r) / (TEETH * (lobe + phase / (2 * Math.PI)));
    };
    let lo = 1 + 1e-9;
    let hi = 20;
    if (rpm <= speedAt(lo) || rpm >= speedAt(hi)) continue;
    for (let i = 0; i < 50; i++) {
      const mid = (lo + hi) / 2;
      if (speedAt(mid) < rpm) lo = mid;
      else hi = mid;
    }
    lowest = Math.min(lowest, -1 / (2 * response(lo).re) / deepestSafe);
  }
  return lowest;
}

// Steps through time after one small bump and returns the tool's position.
// Each tooth cuts the surface that the tooth before it left behind.
export function simulate(rpm, depth, cycles = 60, steps = 80) {
  const dt = (2 * Math.PI) / steps;
  const delay = ((60 / (rpm * TEETH)) * NATURAL_FREQUENCY * steps);
  const push = depth * deepestSafe;
  const x = [1];
  let v = 0;
  for (let i = 0; i < cycles * steps; i++) {
    const back = i - delay;
    const j = Math.floor(back);
    const before = back < 0 ? 0 : x[j] + (back - j) * ((x[j + 1] ?? x[j]) - x[j]);
    v += dt * (push * (before - x[i]) - 2 * DAMPING * v - x[i]);
    x.push(x[i] + dt * v);
  }
  return x;
}
