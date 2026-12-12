const G = 9.8;
const TAU = 2 * Math.PI;
const radians = degrees => degrees * Math.PI / 180;

function motion(mass, speed, radius) {
  const accel = speed * speed / radius;
  return [speed, accel, mass * accel];
}

const POSITIVE = value => value > 0;
const FINITE = () => true;
const NONNEGATIVE = value => value >= 0;
const BANK_ANGLE = value => value >= 0 && value < 90;
const CONE_ANGLE = value => value > 0 && value < 90;

const operations = new Map(Object.entries({
  force: [[POSITIVE, FINITE, POSITIVE], (m, v, r) => {
    const [, accel, force] = motion(m, Math.abs(v), r);
    return [accel, force, m * G];
  }],
  period: [[POSITIVE, POSITIVE, POSITIVE], (m, r, t) => {
    const omega = TAU / t;
    return [...motion(m, omega * r, r), omega];
  }],
  omega: [[POSITIVE, POSITIVE, FINITE], (m, r, w) => motion(m, Math.abs(w) * r, r)],
  rpm: [[FINITE], rpm => [rpm * (TAU / 60)]],
  bankAngle: [[FINITE, POSITIVE], (v, r) => [Math.atan((v * v / r) / G) * 180 / Math.PI]],
  bankSpeed: [[BANK_ANGLE, POSITIVE, NONNEGATIVE], (degrees, r, friction) => {
    const tangent = Math.tan(radians(degrees));
    const denominator = 1 - friction * tangent;
    if (denominator <= 1e-12) throw new RangeError('NO_FINITE_BOUND');
    return [Math.sqrt(r * G * (tangent + friction) / denominator)];
  }],
  pendulum: [[POSITIVE, POSITIVE, CONE_ANGLE], (m, length, degrees) => {
    const theta = radians(degrees);
    const radius = length * Math.sin(theta);
    return [TAU * Math.sqrt(length * Math.cos(theta) / G), radius,
      Math.sqrt(G * radius * Math.tan(theta)), m * G / Math.cos(theta)];
  }],
  loop: [[POSITIVE], r => [Math.sqrt(G * r)]],
}));

export function calculate(mode, values) {
  if (!operations.has(mode)) throw new RangeError('UNKNOWN_MODE');
  const [rules, evaluate] = operations.get(mode);
  if (values.length !== rules.length || values.some((value, i) =>
    !Number.isFinite(value) || !rules[i](value))) throw new RangeError('INVALID_INPUT');
  const result = evaluate(...values);
  if (!result.every(Number.isFinite)) throw new RangeError('OUT_OF_RANGE');
  return result;
}
