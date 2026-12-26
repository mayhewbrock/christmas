const $ = id => document.getElementById(id);
["greeting", "to", "signoff", "from", "hint"].forEach(k => $(k).textContent = LETTER[k]);
document.title = LETTER.title;
const TAU = Math.PI * 2;
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = v => Math.max(0, Math.min(1, v));
const ease = v => v * v * (3 - 2 * v);
const pop = v => 1 + 2.7 * Math.pow(v - 1, 3) + 1.7 * Math.pow(v - 1, 2);
const make = (w, h) => Object.assign(document.createElement("canvas"), { width: w, height: h });
const list = (n, f) => Array.from({ length: n }, (_, i) => f(i));

function carnation([dark, mid, light]) {
  const c = make(300, 360), g = c.getContext("2d");
  g.fillStyle = "#3f9a5c";
  g.beginPath(); g.moveTo(135, 300); g.lineTo(95, 165); g.lineTo(150, 205); g.lineTo(205, 165); g.lineTo(165, 300); g.fill();
  for (let k = 0; k < 5; k++) {
    const n = 12 - k * 2, r = 128 - k * 21;
    for (let i = 0; i < n; i++) {
      const w = TAU / n * .7;
      g.save();
      g.translate(150, 145 - k * 9);
      g.scale(1, .76);
      g.rotate(i / n * TAU + k * .7 + rnd(-.15, .15));
      g.beginPath(); g.moveTo(0, 0);
      for (let j = 0; j <= 10; j++) {
        const a = -w + j * w / 5, q = r * (j % 2 ? 1.03 : .84) + rnd(-5, 5);
        g.lineTo(Math.cos(a) * q, Math.sin(a) * q);
      }
      g.closePath();
      const f = g.createRadialGradient(0, 0, r * .15, 0, 0, r);
      f.addColorStop(0, dark); f.addColorStop(.65, mid); f.addColorStop(1, light);
      g.fillStyle = f; g.fill();
      g.strokeStyle = light; g.lineWidth = 4; g.stroke();
      g.restore();
    }
  }
  return c;
}
const sprites = [["#08164a", "#1d4fd0", "#7fb0ff"], ["#0d2270", "#2f6cf0", "#c4dcff"], ["#06103a", "#173aa8", "#5c8dff"], ["#12307e", "#4a86ff", "#eaf3ff"]].map(carnation);

const flowers = list(23, i => {
  const r = Math.sqrt((i + .5) / 23), a = i * 2.39996;
  return { x: Math.cos(a) * r * 315, y: -400 + Math.sin(a) * r * 200, s: rnd(.62, .76), img: sprites[i % 4], d: r };
}).sort((a, b) => a.y - b.y);
const breath = list(150, () => {
  const a = rnd(0, TAU), r = Math.sqrt(rnd(.5, 1.45));
  return { x: Math.cos(a) * r * 335, y: -400 + Math.sin(a) * r * 225 };
});
const stars = list(170, () => ({ x: Math.random(), y: Math.random(), s: rnd(.6, 3), p: rnd(0, TAU) }));
const sparks = list(520, () => ({ a: rnd(0, TAU), v: rnd(.1, 1) }));

const canvas = $("scene"), ctx = canvas.getContext("2d");
const src = make(1, 1), g = src.getContext("2d", { willReadFrequently: true });
const soft = make(1, 1), sg = soft.getContext("2d");
const atlas = new Map();
let W, H, d, cw, ch, cols, rows, start = null, last = 0, letters = 0;

function resize() {
  d = Math.min(devicePixelRatio || 1, 2);
  W = canvas.clientWidth; H = canvas.clientHeight;
  canvas.width = W * d; canvas.height = H * d;
  cw = Math.min(W, H) < 700 ? 4 : 6; ch = cw * 1.5;
  cols = src.width = Math.ceil(W / cw); rows = src.height = Math.ceil(H / ch);
  soft.width = Math.ceil(cols / 3); soft.height = Math.ceil(rows / 3);
  atlas.clear();
}
addEventListener("resize", resize);
resize();

function glyph(c, color) {
  let a = atlas.get(c + color);
  if (!a) {
    a = make(cw * d, ch * d);
    const x = a.getContext("2d");
    x.font = `700 ${ch * d}px monospace`;
    x.textAlign = "center"; x.textBaseline = "middle";
    x.fillStyle = color;
    x.fillText(c, a.width / 2, a.height / 2);
    atlas.set(c + color, a);
  }
  return a;
}

function ascii() {
  const p = g.getImageData(0, 0, cols, rows).data, w = cols * cw, h = rows * ch;
  sg.clearRect(0, 0, soft.width, soft.height);
  sg.drawImage(src, 0, 0, soft.width, soft.height);
  ctx.imageSmoothingEnabled = false;
  ctx.globalAlpha = .16; ctx.drawImage(src, 0, 0, w, h);
  ctx.imageSmoothingEnabled = true;
  ctx.globalCompositeOperation = "lighter";
  ctx.globalAlpha = .55; ctx.drawImage(soft, 0, 0, w, h);
  ctx.globalCompositeOperation = "source-over";
  const q = v => Math.min(255, Math.round(v * 1.3 / 36) * 36);
  letters = 0;
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const i = (y * cols + x) * 4;
    if (p[i + 3] < 60) continue;
    const r = p[i], gr = p[i + 1], b = p[i + 2], lum = .3 * r + .59 * gr + .11 * b;
    const empty = o => p[i + o * 4 + 3] < 60;
    const word = gr > b && gr > r ? "stemleaf|/" : b > r ? "carnation" : "=+*-:";
    const c = empty(-1) ? "(" : empty(1) ? ")" : empty(-cols) ? "^" : empty(cols) ? "_" : lum > 175 ? "@#%&"[(x * 7 + y * 3) % 4] : lum < 45 ? ":.;'"[(x + y) % 4] : word[(x + y * 5) % word.length];
    ctx.globalAlpha = p[i + 3] / 255;
    ctx.drawImage(glyph(c, `rgb(${q(r)},${q(gr)},${q(b)})`), x * cw, y * ch, cw, ch);
    letters++;
  }
  ctx.globalAlpha = 1;
}

function envelope() {
  const w = Math.min(W * .86, H * .95, 760), h = w * .62;
  return { x: (W - w) / 2, y: (H - h) / 2, w, h };
}

function stamp(x, y, w, alpha) {
  const h = w * 1.2;
  g.save();
  g.globalAlpha = alpha;
  g.translate(x - w / 2, y - h / 2);
  g.fillStyle = "#2458c8";
  g.fillRect(0, 0, w, h);
  for (let i = 0; i <= 6; i++) for (const [a, b] of [[i / 6 * w, 0], [i / 6 * w, h], [0, i / 6 * h], [w, i / 6 * h]]) {
    g.beginPath(); g.arc(a, b, w * .06, 0, TAU); g.fill();
  }
  g.strokeStyle = "#cfe0ff"; g.lineWidth = w * .03;
  g.strokeRect(w * .08, w * .08, w * .84, h - w * .16);
  g.drawImage(sprites[3], w * .1, h * .1, w * .8, w * .96);
  g.restore();
}

function drawEnvelope(t) {
  const e = envelope(), alpha = 1 - clamp((t - .3) / .8);
  if (alpha) {
    g.globalAlpha = alpha;
    g.fillStyle = "#6e6656";
    g.fillRect(e.x, e.y, e.w, e.h);
    g.strokeStyle = "#e6d9b8"; g.lineWidth = ch;
    g.strokeRect(e.x, e.y, e.w, e.h);
    g.beginPath();
    g.moveTo(e.x, e.y); g.lineTo(W / 2, H / 2 + e.h * .08); g.lineTo(e.x + e.w, e.y);
    g.moveTo(e.x, e.y + e.h); g.lineTo(e.x + e.w * .38, H / 2);
    g.moveTo(e.x + e.w, e.y + e.h); g.lineTo(e.x + e.w * .62, H / 2);
    g.stroke();
    g.globalAlpha = 1;
  }
  const fade = 1 - clamp((t - .8) / .6);
  if (fade) stamp(W / 2, H / 2 + e.h * .07, e.w * .2 * (1 + 8 * ease(clamp(t / 1.4))), fade);
}

function at(f, t) {
  const u = 1 - t;
  return [2 * u * t * f.x * .08 + t * t * f.x, 2 * u * t * f.y * .6 + t * t * f.y];
}

function line(color, width, ...pts) {
  g.strokeStyle = color; g.lineWidth = width;
  g.beginPath(); g.moveTo(...pts[0]);
  pts.slice(1).forEach(p => g.lineTo(...p));
  g.stroke();
}

function dot(x, y, rx, ry, color, angle = 0) {
  g.fillStyle = color;
  g.beginPath(); g.ellipse(x, y, rx, ry, angle, 0, TAU); g.fill();
}

function bouquet(t, time) {
  const floor = clamp(t - 3);
  for (let i = 0; floor && i < 110; i++) {
    const a = i / 110 * TAU + time * .15;
    dot(Math.cos(a) * 440, 290 + Math.sin(a) * 65, 9, 7, i % 5 ? "#c9b77a" : "#ffffff");
    if (i < 24) dot(Math.sin(i * 91) * 330, 300 + Math.cos(i * 47) * 45, 20, 8, i % 2 ? "#2f6cf0" : "#7fb0ff", i);
  }
  flowers.forEach((f, i) => {
    const s = ease(clamp((t - 1.4 - f.d) / 2));
    if (!s) return;
    const path = list(13, k => at(f, s * k / 12));
    line(i % 2 ? "#2f8f4e" : "#55c46f", 11, [-f.x * .3 * s, 280 * s], ...path);
    if (s > .5) {
      const [x, y] = at(f, .5), side = i % 2 ? 1 : -1;
      dot(x + side * 45, y - 20, 60 * (s - .5) * 2, 11, "#3fae62", side * -.6);
    }
  });
  breath.forEach((b, i) => {
    const s = clamp((t - 3 - i / 100) * 2);
    if (!s) return;
    line("#2c6a45", 4, [0, -90], [b.x * .4, b.y * .8], [b.x, b.y]);
    dot(b.x, b.y, 10 * s, 10 * s, ["#ffffff", "#b9a8ff", "#cfe0ff"][i % 3]);
  });
  flowers.forEach(f => {
    const s = ease(clamp((t - 1.4 - f.d) / 2));
    if (!s) return;
    const size = f.s * (.15 * s + .85 * pop(clamp((t - 2.7 - f.d * 1.5) / 1.6)));
    g.save();
    g.translate(...at(f, s));
    g.rotate(f.x / 700 + Math.sin(time * 1.3 + f.x) * .03);
    g.drawImage(f.img, -150 * size, -135 * size, 300 * size, 360 * size);
    g.restore();
  });
  if (t > 5.4) {
    const k = pop(clamp(t - 5.4));
    for (const m of [-k, k]) {
      line("#6fa8ff", 26, [0, 50], [m * 100, -15], [m * 150, 40], [m * 100, 90], [0, 50]);
      line("#4d86ff", 22, [0, 50], [m * 35, 140], [m * 110, 230]);
    }
    dot(0, 50, 34 * k, 30 * k, "#dce9ff");
  }
}

function sky(t, time, x, y, s) {
  stars.forEach((p, i) => {
    const a = .2 + .8 * Math.abs(Math.sin(time * (.5 + p.s * .4) + p.p)) ** 3, sx = p.x * W, sy = p.y * H;
    ctx.globalAlpha = a;
    ctx.fillStyle = i % 4 ? "#ffffff" : "#8fb8ff";
    ctx.fillRect(sx, sy, p.s, p.s);
    if (i % 9 === 0) {
      const n = 14 * a;
      ctx.fillRect(sx - n, sy + p.s / 2, n * 2 + p.s, 1);
      ctx.fillRect(sx + p.s / 2, sy - n, 1, n * 2 + p.s);
    }
  });
  ctx.font = "700 15px monospace";
  const put = (c, px, py, a, color) => {
    ctx.globalAlpha = clamp(a); ctx.fillStyle = color; ctx.fillText(c, px, py);
  };
  const age = t - 1;
  if (age > 0 && age < 2.5) sparks.forEach((p, i) => {
    const r = p.v * Math.max(W, H) * .6 * (1 - Math.exp(-2.5 * age));
    put("*+@.o"[i % 5], W / 2 + Math.cos(p.a) * r, H / 2 + Math.sin(p.a) * r + 40 * age * age, 1 - age / 2.5, i % 3 ? "#6fa0ff" : "#ffffff");
  });
  if (t > 4) {
    for (let i = 0; i < 130; i++) {
      const a = time * (.15 + (i % 5) * .04) + i * 2.4, r = 330 + (i * 37) % 160;
      put("✦*+·"[i % 4], x + Math.cos(a) * r * s, y + (-390 + Math.sin(a) * r * .72) * s, Math.abs(Math.sin(time * 3 + i)) * (t - 4), i % 3 ? "#a9c8ff" : "#ffe9a8");
    }
    for (let n = 0; n < 3; n++) {
      const clock = time / 1.8 + n / 3, k = Math.floor(clock) * 3 + n, age = clock % 1;
      const hash = v => Math.abs(Math.sin(k * v) * 43758) % 1;
      for (let i = 0; i < 44; i++) {
        const a = i / 44 * TAU, r = (i % 2 ? 110 : 65) * (1 - (1 - age) ** 3);
        put(i % 2 ? "*" : "+", hash(12.9) * W + Math.cos(a) * r, hash(78.2) * H * .45 + Math.sin(a) * r + 45 * age * age, 1 - age, ["#7fb0ff", "#ffffff", "#c3a8ff"][n]);
      }
    }
    for (let i = 0; i < 60; i++) {
      const p = stars[i], py = ((p.y + time * (.02 + p.s * .012)) % 1) * H;
      put("❀,'~"[i % 4], p.x * W + Math.sin(time + p.p) * 30, py, .8, i % 2 ? "#4d86ff" : "#b9d3ff");
    }
  }
  ctx.globalAlpha = 1;
}

function frame(now) {
  requestAnimationFrame(frame);
  if (now - last < 32) return;
  last = now;
  const t = start === null ? 0 : (now - start) / 1000, time = now / 1000, tall = W <= H;
  const s = tall ? Math.min(H * .55 / 980, W * .98 / 800) : Math.min(H * .95 / 980, W * .41 / 800);
  const move = ease(clamp((t - 6) / 1.2));
  const x = W / 2 - (tall ? 0 : W * .04 * move);
  const y = H / 2 - (tall ? H * .21 * move : 0) + 180 * s;
  ctx.setTransform(d, 0, 0, d, 0, 0);
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, W, H);
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, cols, rows);
  g.setTransform(1 / cw, 0, 0, 1 / ch, 0, 0);
  g.lineCap = g.lineJoin = "round";
  g.save(); g.translate(x, y); g.scale(s, s);
  bouquet(t, time);
  g.restore();
  drawEnvelope(t);
  sky(t, time, x, y, s);
  ascii();
  ctx.font = "12px monospace";
  ctx.fillStyle = "#8c96aa";
  ctx.textAlign = "left";
  ctx.fillText(`bloom ${Math.round(clamp((t - 2.7) / 3) * 100)}%  letters ${letters}`, 14, 24);
  ctx.textAlign = "right";
  ctx.fillText(`t ${t.toFixed(2)}s`, W - 14, 24);
  if (t < .3) {
    const e = envelope();
    ctx.textAlign = "center";
    ctx.font = `700 ${Math.max(13, e.w * .028)}px monospace`;
    [["TO: " + LETTER.to, e.y - 18], ["FROM: " + LETTER.from, e.y + e.h + 30]].forEach(([text, ty]) => {
      ctx.fillStyle = "#fff0cc"; ctx.fillText(text, W / 2, ty);
    });
  }
  ctx.textAlign = "left";
  if (t > 6.5) {
    const n = Math.floor(clamp((t - 7.6) * 30 / LETTER.message.length) * LETTER.message.length);
    $("letter").hidden = false;
    $("typed").textContent = LETTER.message.slice(0, n);
    $("rest").textContent = LETTER.message.slice(n);
    $("replay").hidden = t < 9;
    document.body.classList.add("done");
  }
}
requestAnimationFrame(frame);

const code = [carnation, ascii, bouquet, sky].join("\n").split("\n");
let row = 0;
setInterval(() => {
  row = (row + 1) % code.length;
  $("feed").textContent = list(17, i => String((row + i) % code.length + 1).padStart(3) + "  " + code[(row + i) % code.length]).join("\n");
}, 140);

$("open").addEventListener("click", () => {
  start = performance.now();
  $("open").remove();
});
$("replay").addEventListener("click", () => location.reload());
