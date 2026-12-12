# Amer Karim — Newton's Second Law Lab

Newton's second law as a working page: the acceleration a net force gives a mass, the trolley experiment with a
hanging weight over a pulley and friction on the runway, the mass and friction recovered from a set of readings the
way the graph of a against F gives them, and what the trolley does in the seconds after it starts.

Live page: <https://amerkarim996.github.io/Amer-Karim-Newtons-Second-Law/>

Every number on the page comes from `lib.js`, the same file the test suite runs, so the page and the tests
cannot drift apart.

## What it does

- **The trolley**: the driving force is the hanging weight, the net force takes the friction off it, and the
  acceleration is the net force over the total mass of trolley plus hanging mass, with the tension in the string
  printed too, since that is the number students forget is not the same as the hanging weight.
- **The refusal that matters**: a hanging weight too small to beat the friction gives a clear message instead of a
  negative acceleration.
- **The mass from readings**: F = ma + f, so the gradient of F against a is the mass and the intercept is the
  friction. Any number of readings, least squares, with the count shown.
- **What happens next**: distance ut + ½at² and speed u + at from the acceleration it just found.
- Refusals: a zero or negative mass, a negative friction, fewer than two readings, a set of readings whose
  accelerations are all the same (no gradient), a zero time, and text where a number belongs.

## Worked cases

- A 1 kg trolley with a 0.1 kg hanging weight: 0.981 N driving, 0.891 m/s², tension 0.891 N.
- The same with 0.2 N of friction: net 0.781 N, acceleration 0.71 m/s², tension 0.91 N.
- Readings (1, 0.9), (2, 1.9), (3, 2.9) give a mass of 1 kg and a friction of 0.1 N.
- 2 m/s² from rest for 3 s covers 9 m and reaches 6 m/s.

## What it does not do

No pulley mass, no string stretch, no variable friction, and no rotation of the trolley's wheels. The runway is
straight and level, and the readings are assumed to be taken at steady acceleration.

## Why the numbers can be trusted

`lib.js` holds the maths and is loaded by both the page and the suite. The suite checks three forms of the law, the
trolley with and without friction including the tension, the refusal when friction wins, the mass and friction
recovered from three readings and from two, the distance and speed from rest and from a starting speed, every
refusal, and that the file defines its global in a bare context with no module.

```
npm test
```

## Files

- `lib.js` — the maths, no DOM, works in the page and in Node.
- `index.html` — the page, three sections, Arabic labels, numbers isolated left to right.
- `test/newton.test.mjs` — the suite.
- `.github/workflows/ci.yml` — runs the suite on Node 18, 20 and 22 and checks the page still loads `lib.js`.

MIT licensed.