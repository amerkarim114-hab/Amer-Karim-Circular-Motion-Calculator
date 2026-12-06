const C = require('./lib.js');
const a = require('assert');
const close = (x, y, e) => a.ok(Math.abs(x - y) < (e || 1e-9), x + ' != ' + y);

// centripetal acceleration and force
close(C.centripetalAcceleration(10, 5), 20);
close(C.centripetalAcceleration(2, 0.5), 8);
close(C.centripetalForce(2, 10, 5), 40);

// from a period
const p = C.fromPeriod(2, 5, 2);
close(p.v, Math.PI * 5);
close(p.a, Math.pow(Math.PI * 5, 2) / 5);
close(p.F, 2 * p.a);
close(p.omega, Math.PI);

// from angular velocity
const w = C.fromOmega(2, 5, 2);
close(w.v, 10); close(w.a, 20); close(w.F, 40); close(w.period, Math.PI);

// rpm
close(C.rpmToRadPerSecond(60), 2 * Math.PI);
close(C.rpmToRadPerSecond(3000), 100 * Math.PI);

// banked track without friction: 20 m/s on a 100 m radius gives about 22.2 degrees
close(C.bankedAngle(20, 100, 9.81), 22.183, 1e-3);
close(C.bankedAngle(0, 100, 9.81), 0);

// banked track with friction: friction raises the allowed speed
const dry = C.maxSpeedOnBank(20, 100, 0, 9.81);
const wet = C.maxSpeedOnBank(20, 100, 0.5, 9.81);
a.ok(wet > dry, 'friction should raise the speed');
close(dry, Math.sqrt(100 * 9.81 * Math.tan(20 * Math.PI / 180)), 1e-9);
a.throws(() => C.maxSpeedOnBank(60, 10, 2, 9.81));

// conical pendulum
const cp = C.conicalPendulum(0.5, 1, 30, 9.81);
close(cp.period, 1.866855, 1e-5);
close(cp.radius, 0.5);
close(cp.v, 1.682826, 1e-5);
close(cp.tension, 0.5 * 9.81 / Math.cos(Math.PI / 6));
a.throws(() => C.conicalPendulum(0.5, 1, 0));
a.throws(() => C.conicalPendulum(0.5, 1, 90));

// vertical loop: minimum speed at the top
close(C.loopMinSpeed(5, 9.81), Math.sqrt(49.05));
close(C.loopMinSpeed(1.6, 9.81), Math.sqrt(15.696));

// validation
a.throws(() => C.centripetalAcceleration(5, 0));
a.throws(() => C.centripetalForce(0, 5, 2));
a.throws(() => C.fromPeriod(1, 0, 2));
a.throws(() => C.fromPeriod(1, 2, 0));

// random: v = omega r, F = m v^2/r, the banked angle round trip, and the period identity
let seed = 53;
const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
for (let i = 0; i < 500; i++) {
  const r = 0.1 + rnd() * 100, v = 0.1 + rnd() * 60, m = 0.1 + rnd() * 50;
  close(C.centripetalForce(m, v, r), m * v * v / r, 1e-9);
  close(C.centripetalAcceleration(v, r) * r, v * v, 1e-9);
  // period round trip: the speed from a period gives back the same acceleration
  const T = 0.1 + rnd() * 20;
  const fp = C.fromPeriod(m, r, T);
  close(fp.a, fp.v * fp.v / r, 1e-9);
  close(fp.v * T, 2 * Math.PI * r, 1e-9);
  // omega = 2 pi / T
  close(fp.omega, 2 * Math.PI / T, 1e-12);
  // the banked angle is the angle whose tan is v^2/(rg)
  const th = C.bankedAngle(v, r, 9.81);
  close(Math.tan(th * Math.PI / 180), v * v / (r * 9.81), 1e-9);
  a.ok(th >= 0 && th < 90);
  // on a frictionless bank the maximum speed equals the design speed
  if (th > 0.5) close(C.maxSpeedOnBank(th, r, 0, 9.81), v, 1e-6);
  // the conical pendulum keeps v^2 = g r tan(theta)
  const ang = 5 + rnd() * 80, L = 0.1 + rnd() * 5;
  const c = C.conicalPendulum(m, L, ang, 9.81);
  close(c.v * c.v, 9.81 * c.radius * Math.tan(ang * Math.PI / 180), 1e-8);
  close(c.tension * Math.cos(ang * Math.PI / 180), m * 9.81, 1e-9);
  // the vertical loop needs the top speed at least sqrt(g r)
  const vm = C.loopMinSpeed(r, 9.81);
  close(vm * vm, r * 9.81, 1e-9);
}
console.log('circular motion tests passed (500 random cases)');
