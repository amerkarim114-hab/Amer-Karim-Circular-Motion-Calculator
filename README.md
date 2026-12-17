<!-- ak-author -->
<p align="center">
  <a href="https://eng-amer-karim.vercel.app"><img src="author.png" width="88" height="88" alt="Eng. Amer Karim"></a><br>
  <a href="https://eng-amer-karim.vercel.app"><b>Eng. Amer Karim</b> — Senior 2027 · One Day or Day One</a>
</p>

---

# Amer Karim Circular Motion Calculator

Circular motion for secondary-school physics: centripetal acceleration and force, motion from a period or angular velocity, banked turns with and without friction, the conical pendulum, and the minimum speed at the top of a vertical loop.

## What it does

- **Centripetal acceleration and force:** `a = v2/r` and `F = m v2/r`, with the weight alongside so the student can compare the two forces.
- **From a period or angular velocity:** `v = 2 pi r / T = omega r`, the acceleration and force, the angular velocity, and a revolutions-per-minute conversion.
- **Banked turns:** the design angle `tan(theta) = v2/(r g)` and the maximum speed on a bank of a given angle with friction, next to the frictionless maximum.
- **Conical pendulum and vertical loop:** the period `2 pi sqrt(L cos(theta)/g)`, the circle radius, the speed, the tension, and the minimum speed `sqrt(g r)` at the top of a vertical loop.

## Files

| File | Purpose |
|---|---|
| `index.html` | the page (Arabic, right to left) |
| `lib.js` | the physics: acceleration, force, period, banks, pendulum, loop |
| `test.js` | Node tests: known values plus 500 random cases |

## Tests

```
node test.js
```

Checks a = 20 m/s2 for 10 m/s on a 5 m radius, the force, the period and angular-velocity conversions, 60 rpm to 2 pi rad/s, the 22.18 degree bank for 20 m/s on a 100 m radius, that friction raises the allowed speed, the conical pendulum values, and the vertical loop minimum. Then 500 random cases check F = m v2/r, the period round trip v T = 2 pi r, the bank angle against v2/(r g), that a frictionless bank lets exactly its design speed through, v2 = g r tan(theta) and the tension balance for the conical pendulum, and v2 = g r for the loop.

## Live

https://amerkarim114-hab.github.io/Amer-Karim-Circular-Motion-Calculator/

## Author

Amer Karim. Unofficial student tool.
