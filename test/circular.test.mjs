import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const C = require("../lib.js");
const close = (got, want, tol, label) =>
  assert.ok(Math.abs(got - want) <= tol, `${label}: got ${got}, expected ${want}`);

test("g is 9.8 everywhere, as the curriculum requires", () => {
  assert.equal(C.G, 9.8);
  close(C.bankedAngle(20, 100), C.bankedAngle(20, 100, 9.8), 0, "default g is 9.8");
  close(C.loopMinSpeed(2), Math.sqrt(2 * 9.8), 1e-12, "loop speed uses 9.8");
});

test("centripetal acceleration and force", () => {
  close(C.centripetalAcceleration(10, 5), 20, 1e-12, "a");
  close(C.centripetalAcceleration(2, 0.5), 8, 1e-12, "a");
  close(C.centripetalForce(2, 10, 5), 40, 1e-12, "F");
});

test("from a period: v, a, F and omega", () => {
  const p = C.fromPeriod(2, 5, 2);
  close(p.v, Math.PI * 5, 1e-12, "v");
  close(p.a, Math.pow(Math.PI * 5, 2) / 5, 1e-12, "a");
  close(p.F, 2 * p.a, 1e-12, "F");
  close(p.omega, Math.PI, 1e-12, "omega");
});

test("from angular velocity, and the two routes agree", () => {
  const w = C.fromOmega(2, 5, 2);
  close(w.v, 10, 1e-12, "v");
  close(w.a, 20, 1e-12, "a");
  close(w.F, 40, 1e-12, "F");
  close(w.period, Math.PI, 1e-12, "period");

  for (const [m, r, T] of [[1, 2, 3], [4, 0.75, 0.5], [3, 10, 60]]) {
    const byPeriod = C.fromPeriod(m, r, T);
    const byOmega = C.fromOmega(m, r, (2 * Math.PI) / T);
    close(byOmega.v, byPeriod.v, 1e-9, `v agree for T=${T}`);
    close(byOmega.a, byPeriod.a, 1e-9, `a agree for T=${T}`);
    close(byOmega.F, byPeriod.F, 1e-9, `F agree for T=${T}`);
  }
});

test("rpm to radians per second", () => {
  close(C.rpmToRadPerSecond(60), 2 * Math.PI, 1e-12, "60 rpm");
  close(C.rpmToRadPerSecond(3000), 100 * Math.PI, 1e-12, "3000 rpm");
});

test("banked track without friction: tan(theta) = v squared over r g", () => {
  close(C.bankedAngle(20, 100), 22.2035, 1e-3, "20 m/s on 100 m at g = 9.8");
  close(C.bankedAngle(0, 100), 0, 1e-12, "no speed needs no bank");
  const t = C.bankedAngle(30, 50) * Math.PI / 180;
  close(Math.tan(t), (30 * 30) / (50 * 9.8), 1e-9, "the angle satisfies the relation");
});

test("banked track with friction: the two directions agree at zero friction", () => {
  for (const [v, r] of [[20, 100], [12.5, 40], [35, 250]]) {
    const angle = C.bankedAngle(v, r);
    close(C.maxSpeedOnBank(angle, r, 0), v, 1e-6, `round trip at v=${v}`);
  }
  const dry = C.maxSpeedOnBank(20, 100, 0);
  const wet = C.maxSpeedOnBank(20, 100, 0.6);
  assert.ok(wet > dry, "friction raises the speed the bank can hold");
});

test("conical pendulum: period, radius, speed and tension", () => {
  const p = C.conicalPendulum(1, 2, 60);
  close(p.period, 2 * Math.PI * Math.sqrt((2 * 0.5) / 9.8), 1e-12, "period");
  close(p.radius, 2 * Math.sin(Math.PI / 3), 1e-12, "radius");
  close(p.tension, 9.8 / 0.5, 1e-12, "tension");
  close(p.v * p.v, 9.8 * p.radius * Math.tan(Math.PI / 3), 1e-9, "v squared = g r tan theta");
});

test("vertical loop: the minimum speed at the top is the one where a = g", () => {
  for (const r of [1, 2, 5, 12.5]) {
    const v = C.loopMinSpeed(r);
    close((v * v) / r, 9.8, 1e-12, `a equals g at r=${r}`);
  }
});

test("random cases keep F = m v squared / r and the period relation", () => {
  let seed = 12345;
  const rnd = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  for (let i = 0; i < 300; i += 1) {
    const m = 0.1 + rnd() * 50;
    const r = 0.1 + rnd() * 100;
    const v = 0.1 + rnd() * 60;
    close(C.centripetalForce(m, v, r), (m * v * v) / r, 1e-9, "F relation");
    const T = (2 * Math.PI * r) / v;
    close(C.fromPeriod(m, r, T).v, v, 1e-9, "period round trip");
  }
});

test("bad input is refused with an Arabic explanation, not a silent NaN", () => {
  assert.throws(() => C.centripetalAcceleration(10, 0), /أكبر من صفر/);
  assert.throws(() => C.centripetalAcceleration(10, -1), /أكبر من صفر/);
  assert.throws(() => C.centripetalAcceleration(NaN, 5), /مش رقم/);
  assert.throws(() => C.centripetalForce(0, 10, 5), /أكبر من صفر/);
  assert.throws(() => C.fromPeriod(2, 5, 0), /أكبر من صفر/);
  assert.throws(() => C.maxSpeedOnBank(20, 100, -0.1), /سالب/);
  assert.throws(() => C.conicalPendulum(1, 2, 0), /بين 0 و 90/);
  assert.throws(() => C.conicalPendulum(1, 2, 90), /بين 0 و 90/);
  assert.throws(() => C.loopMinSpeed(0), /أكبر من صفر/);
});

test("the worked examples printed in the README are the numbers the code gives", () => {
  const p = C.fromPeriod(2, 5, 2);
  close(p.v, 15.7080, 1e-4, "v for 2 kg, r = 5 m, T = 2 s");
  close(p.a, 49.3480, 1e-4, "a");
  close(p.F, 98.6960, 1e-4, "F");
  close(C.bankedAngle(20, 100), 22.2035, 1e-4, "bank angle for 20 m/s on 100 m");
  const q = C.conicalPendulum(1, 2, 60);
  close(q.period, 2.0071, 1e-4, "pendulum period");
  close(q.radius, 1.7321, 1e-4, "pendulum radius");
  close(q.v, 5.4222, 1e-4, "pendulum speed");
  close(q.tension, 19.60, 1e-2, "pendulum tension");
  close(C.loopMinSpeed(2), 4.4272, 1e-4, "minimum speed at the top of a 2 m loop");
  close(C.rpmToRadPerSecond(3000), 314.1593, 1e-4, "3000 rpm");
});
