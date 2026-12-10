/** Linear, plane longitudinal wave used only as an enlarged teaching diagram. */
export const soundColors = {bg: '#0a2428', panel: '#12353a', line: '#34555a', ink: '#f8f2e6', muted: '#b2c9c6', teal: '#76e4d2', orange: '#ffb574', yellow: '#ffe18b', green: '#94d6a7'};
export function particlePosition(equilibrium: number, seconds: number, amplitude = 12, wavelength = 150, frequency = .65): number {
  return equilibrium + amplitude * Math.cos(2 * Math.PI * (equilibrium / wavelength - frequency * seconds));
}
export function pathPoint(points: readonly (readonly [number, number])[], fraction: number): [number, number] {
  const lengths = points.slice(1).map((p, i) => Math.hypot(p[0] - points[i][0], p[1] - points[i][1]));
  let distance = Math.max(0, Math.min(1, fraction)) * lengths.reduce((a, b) => a + b, 0);
  for (let i = 0; i < lengths.length; i++) {
    if (distance <= lengths[i] || i === lengths.length - 1) {
      const t = lengths[i] ? distance / lengths[i] : 0;
      return [points[i][0] + (points[i + 1][0] - points[i][0]) * t, points[i][1] + (points[i + 1][1] - points[i][1]) * t];
    }
    distance -= lengths[i];
  }
  return [...points[0]];
}
export const soundPaths = {
  direct: [[240, 440], [660, 440]],
  reflected: [[240, 440], [450, 190], [660, 440]],
  lower: [[240, 440], [450, 650], [660, 440]],
  multiple: [[240, 440], [790, 260], [110, 580], [660, 440]],
} as const;
