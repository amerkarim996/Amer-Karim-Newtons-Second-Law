// Amer Karim Newton's Second Law Lab - the acceleration a net force gives a mass, the trolley experiment
// with its hanging weight and its friction, the graph of a against F, and the mass the experiment implies
// (no DOM)
(function (root) {
  'use strict';

  function num(v, name) {
    var n = Number(v);
    if (!isFinite(n)) throw new Error(name + ' لازم يكون رقم');
    return n;
  }

  function positive(v, name) {
    var n = num(v, name);
    if (n <= 0) throw new Error(name + ' لازم يكون أكبر من صفر');
    return n;
  }

  function notNegative(v, name) {
    var n = num(v, name);
    if (n < 0) throw new Error(name + ' مش ممكن يكون سالب');
    return n;
  }

  function acceleration(o) {
    var force = num(o.force, 'القوة');
    var mass = positive(o.mass, 'الكتلة');
    return { acceleration: force / mass, force: force, mass: mass };
  }

  function forceFor(o) {
    var mass = positive(o.mass, 'الكتلة');
    var a = num(o.acceleration, 'العجلة');
    return { force: mass * a, mass: mass, acceleration: a };
  }

  function massFrom(o) {
    var force = num(o.force, 'القوة');
    var a = positive(o.acceleration, 'العجلة');
    return { mass: force / a, force: force, acceleration: a };
  }

  // the trolley pulled by a hanging mass over a pulley, with friction on the runway
  function trolley(o) {
    var trolleyMass = positive(o.trolleyMass, 'كتلة العربة');
    var hangingMass = positive(o.hangingMass, 'الكتلة المعلقة');
    var g = o.g === undefined ? 9.81 : positive(o.g, 'عجلة الجذب');
    var friction = o.friction === undefined ? 0 : notNegative(o.friction, 'قوة الاحتكاك');
    var driving = hangingMass * g;
    var net = driving - friction;
    var totalMass = trolleyMass + hangingMass;
    if (net <= 0) throw new Error('قوة الاحتكاك أكبر من القوة المحركة، فالعربة مش هتتحرك');
    var a = net / totalMass;
    var tension = trolleyMass * a + friction;
    return {
      acceleration: a,
      drivingForce: driving,
      netForce: net,
      totalMass: totalMass,
      tension: tension,
      friction: friction,
      hangingWeight: driving
    };
  }

  // a set of (force, acceleration) readings: the gradient is the mass being accelerated
  function fromReadings(readings) {
    if (!Array.isArray(readings) || readings.length < 2) throw new Error('لازم قراءتين على الأقل');
    var points = readings.map(function (r, i) {
      if (!r || typeof r !== 'object') throw new Error('القراءة رقم ' + (i + 1) + ' لازم تكون {force, acceleration}');
      return { force: num(r.force, 'القوة في القراءة ' + (i + 1)), acceleration: positive(r.acceleration, 'العجلة في القراءة ' + (i + 1)) };
    });
    var n = points.length;
    var sumF = 0, sumA = 0, sumFA = 0, sumAA = 0;
    points.forEach(function (p) { sumF += p.force; sumA += p.acceleration; sumFA += p.force * p.acceleration; sumAA += p.acceleration * p.acceleration; });
    var denominator = n * sumAA - sumA * sumA;
    if (Math.abs(denominator) < 1e-12) throw new Error('كل قراءات العجلة زي بعضها، فمفيش ميل يتحسب');
    var mass = (n * sumFA - sumA * sumF) / denominator;
    var intercept = (sumF - mass * sumA) / n;
    return { mass: mass, friction: intercept, points: n, gradient: mass };
  }

  function predict(o) {
    var t = positive(o.time, 'الزمن');
    var u = num(o.initialSpeed === undefined ? 0 : o.initialSpeed, 'السرعة الابتدائية');
    var a = num(o.acceleration, 'العجلة');
    var distance = u * t + 0.5 * a * t * t;
    return { distance: distance, speed: u + a * t, time: t };
  }

  var api = {
    acceleration: acceleration,
    forceFor: forceFor,
    massFrom: massFrom,
    trolley: trolley,
    fromReadings: fromReadings,
    predict: predict
  };

  if (typeof module === 'object' && module.exports) module.exports = api;
  root.NewtonSecond = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);