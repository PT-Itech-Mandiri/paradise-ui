/**
 * The bend of a leaf that is turned, as on the web (`page-turn`): the paper is a few flat pieces, each turned a little
 * further than the one before it.
 */

/** How far away the reader's eye is. */
export const EYE = 2300;

/**
 * The angle at each fold of a leaf that is `p` of the way over (0 lies right, 1 lies left). `curl` is how much further the
 * loose edge is turned than the bound one, below 0 when it trails behind.
 */
export function leafAngles(p: number, curl: number, folds: number): number[] {
  "worklet";
  const between = (v: number) => Math.min(Math.PI, Math.max(0, v));
  if (folds === 1) return [p * Math.PI];
  // A hand that leads bends the paper towards the loose edge. The air bends it most where it is bound.
  const weigh: number[] = [];
  for (let i = 1; i < folds; i++) weigh.push(curl > 0 ? 0.35 + i / folds : 1.25 - i / folds);
  let sum = 0;
  for (const v of weigh) sum += v;
  let run = 0;
  let mean = 0;
  for (const v of weigh) mean += (run += v / sum) / folds;
  const base = between(p * Math.PI - curl * mean);
  const tip = between(p * Math.PI + curl * (1 - mean));
  const out = [base];
  for (const v of weigh) out.push(((tip - base) * v) / sum);
  return out;
}
/** Where fold `to` of a leaf lies: how far right of the spine, and how high. */
export function leafFold(angles: readonly number[], to: number, w: number): [x: number, z: number] {
  "worklet";
  let [x, z, a] = [0, 0, 0];
  for (let i = 0; i < to; i++) {
    a += angles[i] ?? 0;
    x += (Math.cos(a) * w) / angles.length;
    z += (Math.sin(a) * w) / angles.length;
  }
  return [x, z];
}
