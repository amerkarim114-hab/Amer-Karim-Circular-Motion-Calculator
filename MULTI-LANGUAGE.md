# Amer Karim: circular-motion

Usage: start a local server with `python3 -m http.server 8000 --bind 127.0.0.1`; then visit `http://127.0.0.1:8000/`. The matching CLI is `node cli.mjs`.

Provide a mode followed by its arguments; every successful line starts with `OK`. Positions in the output are:

| Mode | Input order | Output order |
|---|---|---|
| `force` | mass, speed, radius | acceleration, force, weight |
| `period` | mass, radius, period | speed, acceleration, force, angular speed |
| `omega` | mass, radius, angular velocity | speed, acceleration, force |
| `rpm` | revolutions per minute | rad/s |
| `bankAngle` | speed, radius | degrees |
| `bankSpeed` | degrees, radius, friction coefficient | m/s |
| `pendulum` | mass, length, degrees from vertical | period, radius, speed, tension |
| `loop` | radius | minimum speed at the top |

Inputs and outputs use SI units except degrees and RPM where stated. The gravity constant is 9.8 m/s². Signed speed inputs yield magnitudes for force; RPM conversion preserves sign. `bankSpeed` is an ideal model, not a road-safety recommendation.

Use ASCII decimal numbers or scientific notation in the command line. You can also provide one case per line on standard input. Invalid input starts with `ERROR` and a stable error code instead of results.


## python

```sh
python3 physics.py force 2 10 5
```

## cpp

```sh
g++ -std=c++17 -Wall -Wextra -Wpedantic -O2 physics.cpp -o physics
./physics force 2 10 5
```

## java

```sh
java Physics.java force 2 10 5
```

Run `python3 verify.py` from the repository root to execute the same fixtures across all four languages. It requires Python 3, Node.js 18+, g++ with C++17, and JDK 11+.
