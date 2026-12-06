// Amer Karim Circular Motion Calculator (no DOM, SI)
(function (root) {
  'use strict';
  var G = 9.81;

  function real(v, name) {
    var n = Number(v);
    if (!isFinite(n)) throw new Error('القيمة ' + name + ' مش رقم');
    return n;
  }
  function pos(v, name) {
    var n = real(v, name);
    if (n <= 0) throw new Error('القيمة ' + name + ' لازم تكون أكبر من صفر');
    return n;
  }

  function centripetalAcceleration(v, r) { return Math.pow(real(v, 'v'), 2) / pos(r, 'r'); }
  function centripetalForce(mass, v, r) { return pos(mass, 'm') * centripetalAcceleration(v, r); }

  // From a period: v = 2 pi r / T
  function fromPeriod(mass, r, period) {
    r = pos(r, 'r'); var T = pos(period, 'T');
    var v = 2 * Math.PI * r / T;
    var a = v * v / r;
    return { v: v, a: a, F: pos(mass, 'm') * a, omega: 2 * Math.PI / T };
  }

  function fromOmega(mass, r, omega) {
    r = pos(r, 'r'); var w = real(omega, 'omega');
    var v = Math.abs(w) * r;
    return { v: v, a: w * w * r, F: pos(mass, 'm') * w * w * r, period: w === 0 ? Infinity : 2 * Math.PI / Math.abs(w) };
  }

  function rpmToRadPerSecond(rpm) { return real(rpm, 'rpm') * 2 * Math.PI / 60; }

  // A banked track with no friction: tan(theta) = v^2 / (r g)
  function bankedAngle(v, r, g) {
    g = g === undefined || g === '' ? G : pos(g, 'g');
    var t = Math.pow(real(v, 'v'), 2) / (pos(r, 'r') * g);
    return Math.atan(t) * 180 / Math.PI;
  }

  // A banked track with friction: v = sqrt( r g (tan t + mu) / (1 - mu tan t) )
  function maxSpeedOnBank(angleDeg, r, mu, g) {
    g = g === undefined || g === '' ? G : pos(g, 'g');
    r = pos(r, 'r');
    var t = Math.tan(real(angleDeg, 'الزاوية') * Math.PI / 180);
    mu = real(mu, 'معامل الاحتكاك');
    if (mu < 0) throw new Error('معامل الاحتكاك لا يكون سالبًا');
    var denom = 1 - mu * t;
    if (denom <= 0) throw new Error('الاحتكاك كبير جدًا لهذه الزاوية، السيارة لن تنزلق أصلًا');
    return Math.sqrt(r * g * (t + mu) / denom);
  }

  // Conical pendulum: T = 2 pi sqrt(L cos t / g), v = sqrt(g L sin t tan t)
  function conicalPendulum(mass, length, angleDeg, g) {
    g = g === undefined || g === '' ? G : pos(g, 'g');
    mass = pos(mass, 'm');
    length = pos(length, 'L');
    var deg = real(angleDeg, 'الزاوية');
    if (deg <= 0 || deg >= 90) throw new Error('الزاوية لازم تكون بين 0 و 90 درجة');
    var th = deg * Math.PI / 180;
    return {
      period: 2 * Math.PI * Math.sqrt(length * Math.cos(th) / g),
      radius: length * Math.sin(th),
      v: Math.sqrt(g * length * Math.sin(th) * Math.tan(th)),
      tension: mass * g / Math.cos(th)
    };
  }

  // Minimum speed at the top of a vertical loop so the string stays taut
  function loopMinSpeed(r, g) {
    g = g === undefined || g === '' ? G : pos(g, 'g');
    return Math.sqrt(pos(r, 'r') * g);
  }

  var api = {
    G: G, centripetalAcceleration: centripetalAcceleration, centripetalForce: centripetalForce,
    fromPeriod: fromPeriod, fromOmega: fromOmega, rpmToRadPerSecond: rpmToRadPerSecond,
    bankedAngle: bankedAngle, maxSpeedOnBank: maxSpeedOnBank,
    conicalPendulum: conicalPendulum, loopMinSpeed: loopMinSpeed
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.CircMotionCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
