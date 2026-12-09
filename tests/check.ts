import assert from 'node:assert/strict';
import {circularOrbit, gravity, trajectory} from '../src/lib/physics';
import {normalizeVietnamese} from '../src/lib/normalize';

assert.equal(normalizeVietnamese('H₂O, CO₂, NaCl, 20 Hz, 100°C, 3 × 10⁸ m/s'),
  'nước, khí carbon dioxide, sodium chloride, hai mươi héc, một trăm độ C, ba nhân mười mũ tám mét trên giây');
assert.throws(() => normalizeVietnamese('440 Hz'), /override/);
assert.equal(normalizeVietnamese('440 Hz', {'440 Hz': 'bốn trăm bốn mươi héc'}), 'bốn trăm bốn mươi héc');
for (const t of [0, 1, 3, 9, 0.1]) {
  const {position: p, velocity: v} = circularOrbit(t);
  const g = gravity(p);
  assert.ok(Math.abs(p.x * v.x + p.y * v.y) < 1e-12, 'Velocity must be tangent.');
  assert.ok(p.x * g.x + p.y * g.y < 0, 'Gravity must point inward.');
}
assert.deepEqual(circularOrbit(3), circularOrbit(3), 'Evaluation order cannot change frame state.');
const speed = Math.sqrt(1 / 1.12);
const coarse = trajectory(speed, 1600, 0.004).at(-1)!;
const fine = trajectory(speed, 3200, 0.002).at(-1)!;
const exact = circularOrbit(6.4, 1.12, 1, Math.PI / 2);
// The launched cannon travels clockwise, unlike the default analytic orientation.
const error = (p: {x: number; y: number}) => Math.hypot(p.x + exact.position.x, p.y - exact.position.y);
assert.ok(error(fine.position) < error(coarse.position) / 3, 'Integrator must converge as timestep halves.');
assert.ok(Math.abs(Math.hypot(fine.position.x, fine.position.y) - 1.12) < 1e-4);
assert.ok(trajectory(0.3).length < 1601, 'Slow projectile must reach the surface.');
console.log('Scientific normalizer and orbital model checks passed.');
