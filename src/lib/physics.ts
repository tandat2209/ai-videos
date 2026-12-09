export type Vector = {x: number; y: number};
export type BodyState = {position: Vector; velocity: Vector};

export function circularOrbit(time: number, radius = 1, mu = 1, phase = 0): BodyState {
  if (radius <= 0 || mu <= 0) throw new Error('Orbit radius and gravitational parameter must be positive.');
  const omega = Math.sqrt(mu / radius ** 3);
  const angle = phase + time * omega;
  return {position: {x: radius * Math.cos(angle), y: radius * Math.sin(angle)},
    velocity: {x: -radius * omega * Math.sin(angle), y: radius * omega * Math.cos(angle)}};
}

export function gravity(p: Vector, mu = 1): Vector {
  const r = Math.hypot(p.x, p.y);
  if (!r) throw new Error('Gravity at the model origin is undefined.');
  return {x: -mu * p.x / r ** 3, y: -mu * p.y / r ** 3};
}

/** Velocity Verlet in dimensionless model units, with fixed deterministic steps. */
export function trajectory(speed: number, steps = 1600, dt = 0.004, radius = 1.12): BodyState[] {
  let position = {x: 0, y: radius};
  let velocity = {x: speed, y: 0};
  const states: BodyState[] = [{position, velocity}];
  for (let i = 0; i < steps; i++) {
    const a = gravity(position);
    const next = {x: position.x + velocity.x * dt + a.x * dt ** 2 / 2,
      y: position.y + velocity.y * dt + a.y * dt ** 2 / 2};
    const nextA = gravity(next);
    velocity = {x: velocity.x + (a.x + nextA.x) * dt / 2,
      y: velocity.y + (a.y + nextA.y) * dt / 2};
    position = next;
    if (Math.hypot(position.x, position.y) <= 1) break;
    states.push({position, velocity});
  }
  return states;
}
