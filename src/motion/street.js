/*
 * Sokağın sarsıntı modeli.
 * Her binanın ilk iki titreşim modu hesaplanır. Periyot için yaygın kaba kural
 * kullanılır: kat başına yaklaşık 0,1 saniye. Bu yüzden alçak binalar hızlı ve sert,
 * yüksek binalar yavaş ve geniş salınır. Güvenlik notuyla ilgisi yoktur.
 */
const DAMPING = 0.05;
const STEP = 1 / 240;
const LIMIT = 30; // SVG biriminde en büyük çatı ötelenmesi
const QUAKE_SECONDS = 7;
const EMPHASIS = 2.2; // salınım gözle izlenebilsin diye abartılır

// Yer hareketi: [frekans (Hz), genlik, faz]
const WAVES = [
  [0.5, 2, 0.4],
  [0.75, 2.4, 1.9],
  [1.1, 2, 0],
  [1.7, 1.1, 2.6],
  [2.6, 0.5, 1.1]
];

const REST = { q1: 0, q2: 0, v1: 0, v2: 0 };

export const prefersStill = () =>
  typeof window.matchMedia !== "function" || window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const periodOf = (floors) => Math.max(1, floors) * 0.1;

function groundAt(time, endless) {
  const rise = Math.min(time / 0.8, 1);
  const fade = endless || time < 3.5 ? 1 : Math.exp(-(time - 3.5) * 1.1);
  let x = 0;
  let a = 0;
  WAVES.forEach(([frequency, amplitude, phase]) => {
    const w = 2 * Math.PI * frequency;
    const wave = amplitude * Math.sin(w * time + phase);
    x += wave;
    a -= w * w * wave;
  });
  return { x: x * rise * fade, a: a * rise * fade * EMPHASIS };
}

function shiftAt(body, height) {
  const shift = Math.sin((Math.PI * height) / 2) * body.q1 + Math.sin((3 * Math.PI * height) / 2) * body.q2;
  return LIMIT * Math.tanh(shift / LIMIT);
}

// parts[0] çatı, parts[1..] zeminden yukarı katlardır. Her kat altındakine eğilerek bağlanır.
function paint(body, groundX) {
  const { parts, count, floorHeight } = body;
  parts[0]?.setAttribute("transform", `translate(${(shiftAt(body, 1) + groundX).toFixed(2)} 0)`);
  let below = groundX;
  for (let i = 0; i < count; i += 1) {
    const above = shiftAt(body, (i + 1) / count) + groundX;
    const skew = (below - above) / floorHeight;
    parts[i + 1]?.setAttribute(
      "transform",
      `matrix(1 0 ${skew.toFixed(5)} 1 ${(below + skew * floorHeight * i).toFixed(2)} 0)`
    );
    below = above;
  }
}

function advance(body, acceleration) {
  if (body.held !== null) {
    body.q1 += (body.held - body.q1) * 0.08;
    body.q2 *= 0.9;
    body.v1 = 0;
    body.v2 = 0;
    return;
  }
  const w1 = (2 * Math.PI) / periodOf(body.count);
  const w2 = w1 * 3;
  body.v1 += (-1.27 * acceleration - 2 * DAMPING * w1 * body.v1 - w1 * w1 * body.q1) * STEP;
  body.q1 += body.v1 * STEP;
  body.v2 += (-0.42 * acceleration - 2 * DAMPING * w2 * body.v2 - w2 * w2 * body.q2) * STEP;
  body.q2 += body.v2 * STEP;
}

const isCalm = (body) =>
  body.held === null &&
  Math.abs(body.q1) < 0.06 &&
  Math.abs(body.q2) < 0.06 &&
  Math.abs(body.v1) < 0.6 &&
  Math.abs(body.v2) < 0.6;

export function createStreet() {
  const bodies = new Set();
  const frameListeners = new Set();
  const stateListeners = new Set();
  let quake = null;
  let frame = 0;
  let last = 0;
  let spare = 0;

  const setQuake = (next) => {
    const changed = Boolean(next) !== Boolean(quake);
    quake = next;
    if (changed) stateListeners.forEach((listener) => listener(Boolean(quake)));
  };

  // Geçen süreyi sabit adımlarla hesaplar, o anki yer ötelenmesini döndürür.
  const simulate = (seconds) => {
    spare += seconds;
    while (spare >= STEP) {
      spare -= STEP;
      if (quake) quake.time += STEP;
      const acceleration = quake ? groundAt(quake.time, quake.endless).a : 0;
      bodies.forEach((body) => advance(body, acceleration));
    }
    return quake ? groundAt(quake.time, quake.endless).x : 0;
  };

  const notify = (seconds, groundX) => {
    const main = [...bodies].find((body) => body.main) || [...bodies][0];
    const roof = main ? shiftAt(main, 1) + groundX : 0;
    frameListeners.forEach((listener) => listener(seconds, roof, groundX));
  };

  const tick = (now) => {
    const seconds = Math.max(0, Math.min((now - last) / 1000, 1 / 30));
    last = now;
    const groundX = simulate(seconds);
    if (quake && !quake.endless && quake.time > QUAKE_SECONDS) setQuake(null);

    const calm = !quake && [...bodies].every(isCalm);
    if (calm) bodies.forEach((body) => Object.assign(body, REST));
    const x = calm ? 0 : groundX;
    bodies.forEach((body) => paint(body, x));
    notify(seconds, x);
    frame = calm ? 0 : requestAnimationFrame(tick);
  };

  const wake = () => {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  };

  return {
    add(body) {
      bodies.add(body);
      return () => {
        bodies.delete(body);
        if (bodies.size === 0) {
          cancelAnimationFrame(frame);
          frame = 0;
        }
      };
    },

    quake({ endless = false } = {}) {
      if (prefersStill()) {
        // Hareket istemeyen ziyaretçi sarsıntıyı yalnızca çizgi olarak görür.
        quake = { time: 0, endless: false };
        while (quake.time < QUAKE_SECONDS) notify(1 / 60, simulate(1 / 60));
        quake = null;
        bodies.forEach((body) => Object.assign(body, REST));
        return;
      }
      setQuake({ time: 0, endless });
      wake();
    },

    stop() {
      setQuake(null);
    },

    push(body, velocity) {
      if (prefersStill()) return;
      body.v1 += velocity;
      wake();
    },

    pushAll(distance) {
      if (prefersStill()) return;
      bodies.forEach((body) => {
        body.v1 += (distance * 2 * Math.PI) / periodOf(body.count);
      });
      wake();
    },

    hold(body, distance) {
      if (prefersStill()) return;
      body.held = Math.max(-34, Math.min(34, distance));
      wake();
    },

    release(body) {
      body.held = null;
    },

    onFrame(listener) {
      frameListeners.add(listener);
      return () => frameListeners.delete(listener);
    },

    onState(listener) {
      stateListeners.add(listener);
      return () => stateListeners.delete(listener);
    }
  };
}
