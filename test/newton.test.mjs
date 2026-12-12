import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import vm from "node:vm";
import { readFileSync } from "node:fs";

const require = createRequire(import.meta.url);
const N = require("../lib.js");

const close = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} should be ${b}`);

test("the acceleration a force gives a mass", () => {
  close(N.acceleration({ force: 10, mass: 2 }).acceleration, 5);
  close(N.acceleration({ force: 0, mass: 2 }).acceleration, 0);
  close(N.forceFor({ mass: 2, acceleration: 5 }).force, 10);
  close(N.massFrom({ force: 10, acceleration: 5 }).mass, 2);
});

test("the trolley pulled by a hanging mass", () => {
  const t = N.trolley({ trolleyMass: 1, hangingMass: 0.1 });
  close(t.drivingForce, 0.981);
  close(t.totalMass, 1.1);
  close(t.acceleration, 0.981 / 1.1, 1e-12);
  close(t.tension, 1 * (0.981 / 1.1), 1e-12);
});

test("friction slows the trolley and the net force is what counts", () => {
  const t = N.trolley({ trolleyMass: 1, hangingMass: 0.1, friction: 0.2 });
  close(t.netForce, 0.781);
  close(t.acceleration, 0.781 / 1.1, 1e-12);
  close(t.tension, 1 * (0.781 / 1.1) + 0.2, 1e-12);
});

test("a trolley held by too much friction does not move", () => {
  assert.throws(() => N.trolley({ trolleyMass: 1, hangingMass: 0.01, friction: 1 }), /مش هتتحرك/);
});

test("the mass behind a set of readings, and the friction from the intercept", () => {
  const readings = [
    { force: 1, acceleration: 0.9 },
    { force: 2, acceleration: 1.9 },
    { force: 3, acceleration: 2.9 }
  ];
  const r = N.fromReadings(readings);
  close(r.mass, 1, 1e-9);
  close(r.friction, 0.1, 1e-9);
  assert.equal(r.points, 3);
});

test("the readings with a different mass give that mass", () => {
  const r = N.fromReadings([{ force: 2, acceleration: 1 }, { force: 4, acceleration: 2 }]);
  close(r.mass, 2);
  close(r.friction, 0);
});

test("what happens next from a starting speed", () => {
  const p = N.predict({ acceleration: 2, time: 3 });
  close(p.distance, 9);
  close(p.speed, 6);
  const q = N.predict({ acceleration: 2, time: 3, initialSpeed: 1 });
  close(q.distance, 12);
  close(q.speed, 7);
});

test("what it refuses, and the global for a bare page", () => {
  assert.throws(() => N.acceleration({ force: 10, mass: 0 }), /أكبر من صفر/);
  assert.throws(() => N.acceleration({ force: 10, mass: "abc" }), /لازم يكون رقم/);
  assert.throws(() => N.trolley({ trolleyMass: 0, hangingMass: 1 }), /أكبر من صفر/);
  assert.throws(() => N.trolley({ trolleyMass: 1, hangingMass: 1, friction: -1 }), /سالب/);
  assert.throws(() => N.fromReadings([{ force: 1, acceleration: 1 }]), /قراءتين على الأقل/);
  assert.throws(() => N.fromReadings([{ force: 1, acceleration: 2 }, { force: 2, acceleration: 2 }]), /مفيش ميل/);
  assert.throws(() => N.predict({ acceleration: 1, time: 0 }), /أكبر من صفر/);

  const code = readFileSync(new URL("../lib.js", import.meta.url), "utf8");
  const box = { Math: Math, Number: Number, Array: Array, isFinite: isFinite };
  box.globalThis = box;
  vm.createContext(box);
  vm.runInContext(code, box);
  assert.equal(typeof box.NewtonSecond.trolley, "function");
  close(box.NewtonSecond.acceleration({ force: 10, mass: 2 }).acceleration, 5);
  close(box.NewtonSecond.fromReadings([{ force: 2, acceleration: 1 }, { force: 4, acceleration: 2 }]).mass, 2);
});