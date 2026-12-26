const $ = id => document.getElementById(id);
["to", "from", "message", "greeting", "signoff", "hint"].forEach(k => $(k).textContent = LETTER[k]);
document.title = LETTER.title;

const TAU = Math.PI * 2;
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = v => Math.max(0, Math.min(1, v));
const ease = v => v < .5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2;
const pop = v => 1 + 2.7 * Math.pow(v - 1, 3) + 1.7 * Math.pow(v - 1, 2);

function carnation([dark, mid, light]) {
  const c = document.createElement("canvas");
  c.width = 300; c.height = 360;
  const g = c.getContext("2d");
  g.fillStyle = "#4f7a5a";
  g.beginPath();
  g.moveTo(138, 290); g.quadraticCurveTo(120, 220, 92, 165);
  [[122, 185], [135, 150], [150, 190], [168, 150], [180, 185], [208, 165]].forEach(p => g.lineTo(...p));
  g.quadraticCurveTo(180, 220, 162, 290);
  g.fill();
  for (let k = 0; k < 7; k++) {
    const r = 122 - k * 15, cx = 150 + rnd(-7, 7), cy = 138 - k * 7, phase = rnd(0, TAU);
    g.beginPath();
    for (let i = 0; i <= 110; i++) {
      const a = i / 110 * TAU;
      const q = r * (1 + (i % 2 ? .06 : -.05) + .09 * Math.sin(a * 9 + phase) + rnd(-.04, .04));
      g.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q * .74);
    }
    g.closePath();
    const f = g.createRadialGradient(cx, cy + 20, 4, cx, cy, r);
    f.addColorStop(0, dark); f.addColorStop(.65, mid); f.addColorStop(1, light);
    g.shadowColor = "#0b1c4499"; g.shadowBlur = 12; g.shadowOffsetY = 4;
    g.fillStyle = f; g.fill();
    g.shadowColor = "transparent";
    g.strokeStyle = light; g.lineWidth = 1.5; g.stroke();
    g.save(); g.clip();
    g.font = "bold 11px monospace";
    for (let i = 0; i < r * 1.3; i++) {
      const a = rnd(0, TAU), q = r * rnd(.45, 1);
      g.fillStyle = Math.random() < .6 ? light + "bb" : dark + "99";
      g.fillText("love"[i % 4], cx + Math.cos(a) * q, cy + Math.sin(a) * q * .74);
    }
    g.restore();
  }
  return c;
}

const sprites = [["#14306e", "#2c57b0", "#8fb4f2"], ["#1b3f8c", "#3f73c9", "#b9d3fb"], ["#0f2760", "#24489a", "#719be6"], ["#27519c", "#5d8ddb", "#d3e4ff"]].map(carnation);
$("mini").getContext("2d").drawImage(sprites[3], 0, 0);

const N = 21;
const flowers = Array.from({ length: N }, (_, i) => {
  const r = Math.sqrt((i + .5) / N), a = i * 2.39996;
  return { x: Math.cos(a) * r * 305, y: -400 + Math.sin(a) * r * 195, s: rnd(.66, .8), img: sprites[i % 4], d: r };
}).sort((a, b) => a.y - b.y);
const breath = Array.from({ length: 130 }, () => {
  const a = rnd(0, TAU), r = Math.sqrt(rnd(.3, 1.25));
  return { x: Math.cos(a) * r * 340, y: -400 + Math.sin(a) * r * 235, s: rnd(3, 7) };
});
const petals = Array.from({ length: 46 }, () => ({ x: Math.random(), y: Math.random(), s: rnd(5, 12), v: rnd(.025, .07), p: rnd(0, TAU) }));

const canvas = $("scene"), ctx = canvas.getContext("2d");
let W, H, start = null;
function resize() {
  const d = Math.min(devicePixelRatio || 1, 2);
  W = canvas.clientWidth; H = canvas.clientHeight;
  canvas.width = W * d; canvas.height = H * d;
  ctx.setTransform(d, 0, 0, d, 0, 0);
}
addEventListener("resize", resize);
resize();

function layout() {
  const tall = W <= H;
  const s = tall ? Math.min(H * .56 / 980, W * .98 / 800) : Math.min(H * .95 / 980, W * .5 / 800);
  return { s, x: tall ? W / 2 : W * .29, y: (tall ? H * .29 : H / 2) + 180 * s };
}

function shape(points, fill) {
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  points.slice(1).forEach(p => ctx.lineTo(...p));
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function paper(alpha, points, fill) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(0, (1 - alpha) * 120);
  ctx.shadowColor = "#0007"; ctx.shadowBlur = 16;
  shape(points, fill);
  ctx.restore();
}

function at(f, t) {
  const u = 1 - t;
  return [2 * u * t * f.x * .08 + t * t * f.x, 2 * u * t * f.y * .6 + t * t * f.y];
}

function leaf(x, y, angle, len) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * .5, -24, len, 6);
  ctx.quadraticCurveTo(len * .5, 4, 0, 0);
  ctx.fillStyle = "#6f9a7c";
  ctx.fill();
  ctx.restore();
}

function bouquet(t, time) {
  const wrap = ease(clamp((t - 4.6) / 1.2));
  paper(wrap, [[-400, -360], [-220, -470], [0, -420], [230, -480], [400, -350], [50, 260], [-50, 260]], "#a47a4d");
  ctx.lineCap = "round";
  flowers.forEach((f, i) => {
    const g = ease(clamp((t - 1 - f.d) / 2));
    if (!g) return;
    ctx.strokeStyle = i % 2 ? "#4f7a4f" : "#62905c";
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(-f.x * .3 * g, 290 * g);
    ctx.lineTo(0, 0);
    for (let k = 1; k <= 16; k++) ctx.lineTo(...at(f, g * k / 16));
    ctx.stroke();
    if (g > .5) leaf(...at(f, .5), Math.atan2(f.y, f.x) + (i % 2 ? .6 : -.6), 130 * clamp((g - .5) * 2));
  });
  const dots = clamp((t - 3) / 2);
  breath.forEach((b, i) => {
    if (i / breath.length > dots) return;
    ctx.strokeStyle = "#7d9a6d88"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, -80); ctx.quadraticCurveTo(0, b.y * .7, b.x, b.y); ctx.stroke();
    ctx.fillStyle = i % 4 ? "#fff8e8" : "#cfe0ff";
    ctx.beginPath(); ctx.arc(b.x, b.y, b.s, 0, TAU); ctx.fill();
  });
  paper(wrap, [[-340, -270], [-90, -170], [110, 70], [50, 260], [-50, 260]], "#c59a66");
  paper(wrap, [[345, -260], [70, -150], [-130, 80], [-50, 260], [50, 260]], "#d4ad78");
  flowers.forEach(f => {
    const g = ease(clamp((t - 1 - f.d) / 2));
    if (!g) return;
    const bloom = clamp((t - 2.3 - f.d * 1.5) / 1.5);
    const size = f.s * (.18 * g + .82 * pop(bloom));
    ctx.save();
    ctx.translate(...at(f, g));
    ctx.rotate(f.x / 700 + Math.sin(time * 1.3 + f.x) * .025);
    ctx.drawImage(f.img, -150 * size, -130 * size, 300 * size, 360 * size);
    ctx.restore();
  });
  const tie = pop(clamp((t - 5.4) / .9));
  if (t > 5.4) {
    ctx.save();
    ctx.translate(0, 45);
    ctx.scale(tie, tie);
    ctx.lineWidth = 24; ctx.strokeStyle = "#2f5d9f"; ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.bezierCurveTo(-190, -120, -190, 80, 0, 0);
    ctx.bezierCurveTo(190, -120, 190, 80, 0, 0);
    ctx.moveTo(0, 0); ctx.quadraticCurveTo(-20, 90, -100, 170);
    ctx.moveTo(0, 0); ctx.quadraticCurveTo(40, 100, 90, 185);
    ctx.stroke();
    ctx.fillStyle = "#4676bd";
    ctx.beginPath(); ctx.arc(0, 0, 30, 0, TAU); ctx.fill();
    ctx.restore();
  }
}

function draw(now) {
  requestAnimationFrame(draw);
  ctx.clearRect(0, 0, W, H);
  if (start === null) return;
  const t = (now - start) / 1000, L = layout(), move = ease(clamp((t - 6) / 1.4));
  const x = W / 2 + (L.x - W / 2) * move, mid = H / 2 + 180 * L.s, y = mid + (L.y - mid) * move;
  const glow = ctx.createRadialGradient(x, y - 380 * L.s, 0, x, y - 380 * L.s, 650 * L.s);
  glow.addColorStop(0, `rgba(150,185,255,${.45 * clamp(t - 1)})`);
  glow.addColorStop(1, "rgba(150,185,255,0)");
  ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(L.s, L.s);
  bouquet(t, now / 1000);
  ctx.restore();
  if (t < 4) return;
  ctx.globalAlpha = clamp(t - 4);
  petals.forEach((p, i) => {
    const py = ((p.y + t * p.v) % 1) * (H + 40) - 20;
    const px = p.x * W + Math.sin(t + p.p) * 30;
    ctx.fillStyle = ["#6f9be0", "#3d6fc0", "#b7d0f5"][i % 3];
    ctx.beginPath();
    ctx.ellipse(px, py, p.s, p.s * (.25 + .35 * Math.abs(Math.sin(t * 2 + p.p))), t + p.p, 0, TAU);
    ctx.fill();
    if (i % 3 === 0) {
      ctx.fillStyle = `rgba(255,235,180,${Math.abs(Math.sin(t * 1.7 + p.p))})`;
      ctx.font = "16px serif";
      ctx.fillText("✦", p.y * W, p.x * H);
    }
  });
  ctx.globalAlpha = 1;
}
requestAnimationFrame(draw);

$("stamp").addEventListener("click", () => {
  const stamp = $("stamp"), letter = $("letter");
  if (start !== null || stamp.disabled) return;
  stamp.disabled = true;
  const r = stamp.getBoundingClientRect(), L = layout();
  const flyer = stamp.cloneNode(true);
  flyer.removeAttribute("id");
  flyer.classList.add("flyer");
  flyer.querySelector("canvas").getContext("2d").drawImage(sprites[3], 0, 0);
  const css = getComputedStyle(stamp);
  Object.assign(flyer.style, { left: r.left + "px", top: r.top + "px", width: css.width, height: css.height, background: "#2f5d9f", color: "#f6ead0", border: "0", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" });
  flyer.querySelector("canvas").style.cssText = "width:62px;height:74px";
  document.body.append(flyer);
  letter.classList.add("gone");
  $("hint").style.opacity = 0;
  const dx = W / 2 - (r.left + r.width / 2), dy = H / 2 + 180 * L.s - (r.top + r.height / 2);
  const big = Math.max(W, H) / 70;
  flyer.animate([
    { transform: "none", opacity: 1 },
    { transform: `translate(${dx * .5}px,${dy * .3}px) scale(2.4) rotate(-12deg)`, opacity: 1, offset: .4 },
    { transform: `translate(${dx}px,${dy}px) scale(${big}) rotate(0deg)`, opacity: 0 }
  ], { duration: 1600, easing: "ease-in", fill: "forwards" }).onfinish = () => flyer.remove();
  setTimeout(() => start = performance.now(), 800);
  setTimeout(() => {
    letter.classList.remove("gone");
    letter.classList.add("floor");
  }, 6900);
  setTimeout(() => $("replay").hidden = false, 8500);
});
$("replay").addEventListener("click", () => location.reload());
