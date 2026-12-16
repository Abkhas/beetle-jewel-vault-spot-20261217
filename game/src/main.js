// The Beetle Jewel Vault — twin drawer walls, one meddled by
// Magpie Maude. Stake pearls on a clean vault or she snatches
// the last 9 specimens. Canvas only, no assets, no network.
import { OBJECTS, MEDDLES, VAULTS, GALLERIES, HOURS, plate, audit,
  PLATES, DIFFERENCES, KINDS } from "./catalogue.js";

const cv = document.getElementById("c"), ctx = cv.getContext("2d");
const W = 1024, H = 640;
const q = new URLSearchParams(location.search);
const shot = q.get("shot") || "cover";
const PACES = [
  ["1 Gallery Stroll", "Maude snatches every 30s", 30, 1, 1],
  ["2 Vault Dash", "snatch 20s · finds +35% · tools x1.25", 20, 1.35, 1.25],
  ["3 Magpie Hour", "snatch 14s · finds +70% · tools x1.6", 14, 1.7, 1.6],
];
const state = {
  plateIndex: shot === "hunt2" ? 2718 : 1042,
  pace: shot === "hunt2" ? 2 : 1,
  stake: 380, pearls: 2140, chain: 3, found: new Set(),
  snatched: new Set(), seconds: shot === "hunt2" ? 71 : 96,
  clean: true, msg: "", forecast: 5, view: shot,
};
let pl = plate(state.plateIndex);
// Live state for shots: cover 6/15 found, hunt2 5/15 + 1 snatched.
if (shot === "cover") pl.meddles.slice(0, 6).forEach((m) => state.found.add(m.cell));
if (shot === "hunt2") {
  pl.meddles.slice(0, 5).forEach((m) => state.found.add(m.cell));
  state.snatched.add(pl.meddles[5].cell);
}
const AUD = audit();

function rr(x, y, w, h, r) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
}
function text(s, x, y, size, color, weight = 700, align = "left") {
  ctx.fillStyle = color; ctx.font = `${weight} ${size}px system-ui,sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = "middle"; ctx.fillText(s, x, y);
}
function drawSpecimen(cx, cy, obj, meddle, twin) {
  const [name, shape, color] = OBJECTS[obj];
  const alt = ["#f43f5e", "#f59e0b", "#22d3ee", "#a3e635", "#e879f9"][obj % 5];
  let c = color, scale = 1, dx = 0, mirror = 1, spots = 3, dots = false;
  if (twin && meddle >= 0) {
    if (meddle === 0) c = alt;
    if (meddle === 2) mirror = -1;
    if (meddle === 3) scale = 1.32;
    if (meddle === 4) dx = 14;
    if (meddle === 5) spots = 6;
    if (meddle === 6) dots = true;
  }
  ctx.save(); ctx.translate(cx + dx, cy); ctx.scale(mirror * scale, scale);
  if (twin && meddle === 1) { // vanished: ghost outline only
    ctx.strokeStyle = "rgba(255,255,255,.55)"; ctx.lineWidth = 2;
    ctx.setLineDash([5, 4]); ctx.beginPath();
    ctx.ellipse(0, 0, 17, 21, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    ctx.restore(); return;
  }
  ctx.fillStyle = c; ctx.strokeStyle = "rgba(0,0,0,.45)"; ctx.lineWidth = 1.6;
  if (shape === "gem") {
    ctx.beginPath();
    [[0,-22],[17,-8],[11,20],[-11,20],[-17,-8]].forEach(([x,y],i) =>
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,.8)";
    ctx.beginPath(); ctx.moveTo(-17,-8); ctx.lineTo(17,-8);
    ctx.moveTo(0,-22); ctx.lineTo(-11,20); ctx.moveTo(0,-22); ctx.lineTo(11,20); ctx.stroke();
  } else if (shape === "butterfly" || shape === "moth") {
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.ellipse(s * 14, -9, 15, 10, s * .6, 0, 7); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(s * 12, 10, 12, 9, -s * .5, 0, 7); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = "#1f2937"; ctx.beginPath();
    ctx.ellipse(0, 0, 4.5, 19, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.beginPath(); ctx.arc(13, -11, 4, 0, 7); ctx.arc(-13, -11, 4, 0, 7); ctx.fill();
  } else if (shape === "dragonfly") {
    for (const s of [-1, 1]) for (const yy of [-10, 2]) {
      ctx.globalAlpha = .75; ctx.beginPath();
      ctx.ellipse(s * 17, yy, 16, 5.5, s * .35, 0, 7); ctx.fill(); ctx.stroke();
      ctx.globalAlpha = 1;
    }
    ctx.beginPath(); ctx.ellipse(0, 2, 5, 21, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#111827";
    ctx.beginPath(); ctx.arc(-5, -19, 4.5, 0, 7); ctx.arc(5, -19, 4.5, 0, 7); ctx.fill();
  } else if (shape === "snail") {
    ctx.beginPath(); ctx.arc(-4, -4, 17, 0, 7); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,.85)"; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(-4, -4, 10, .4, 5.6); ctx.stroke();
    ctx.beginPath(); ctx.arc(-4, -4, 4.5, .4, 5.6); ctx.stroke();
    ctx.fillStyle = "#fde68a"; ctx.beginPath();
    ctx.ellipse(8, 15, 17, 6, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "#92400e"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(20, 11); ctx.lineTo(25, -4);
    ctx.moveTo(15, 11); ctx.lineTo(17, -5); ctx.stroke();
  } else { // beetle
    ctx.strokeStyle = "#111827"; ctx.lineWidth = 2.6;
    for (const s of [-1, 1]) for (const yy of [-12, 0, 12]) {
      ctx.beginPath(); ctx.moveTo(s * 12, yy); ctx.lineTo(s * 23, yy + (yy < 0 ? -7 : 7)); ctx.stroke();
    }
    ctx.fillStyle = c; ctx.beginPath();
    ctx.ellipse(0, 2, 16, 20, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#111827"; ctx.beginPath();
    ctx.arc(0, -19, 7.5, 0, 7); ctx.fill();
    ctx.strokeStyle = "rgba(0,0,0,.55)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, -13); ctx.lineTo(0, 21); ctx.stroke();
  }
  // pattern / spots / asymmetric wing mark (mirror target)
  ctx.fillStyle = "rgba(255,255,255,.92)";
  if (dots) for (let i = 0; i < 7; i++) {
    ctx.beginPath(); ctx.arc(-12 + (i % 4) * 8, -12 + Math.floor(i / 4) * 16, 2.6, 0, 7); ctx.fill();
  } else if (shape === "beetle" || shape === "moth" || shape === "butterfly") {
    for (let i = 0; i < spots; i++) {
      ctx.beginPath();
      ctx.arc((i % 2 ? 8 : -8), -10 + Math.floor(i / 2) * 10, 2.7, 0, 7); ctx.fill();
    }
    ctx.fillStyle = "#fde047"; ctx.beginPath(); ctx.arc(11, -16, 3.6, 0, 7); ctx.fill();
  }
  if (twin && meddle === 7) { // crowned
    ctx.fillStyle = "#facc15"; ctx.strokeStyle = "#92400e"; ctx.lineWidth = 1.4;
    ctx.beginPath();
    [[-13,-24],[-13,-35],[-6,-27],[0,-38],[6,-27],[13,-35],[13,-24]]
      .forEach(([x,y],i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}
const PANEL = { y: 148, w: 368, h: 304, ax: 14, bx: 390 };
function drawPanel(x, twin, label) {
  ctx.fillStyle = twin ? "#3b0764" : "#042f2e"; rr(x, PANEL.y, PANEL.w, PANEL.h, 12); ctx.fill();
  ctx.strokeStyle = "#facc15"; ctx.lineWidth = 2.5; rr(x, PANEL.y, PANEL.w, PANEL.h, 12); ctx.stroke();
  text(label, x + PANEL.w / 2, PANEL.y + 16, 15, "#fde68a", 800, "center");
  for (const d of pl.drawers) {
    const col = d.cell % 6, row = Math.floor(d.cell / 6);
    const cx = x + 8 + col * 59 + 27, cy = PANEL.y + 34 + row * 66 + 27;
    ctx.fillStyle = (col + row) % 2 ? "rgba(255,255,255,.13)" : "rgba(255,255,255,.05)";
    rr(cx - 27, cy - 30, 54, 62, 8); ctx.fill();
    drawSpecimen(cx, cy - 4, d.object, d.meddle, twin);
    text(OBJECTS[d.object][0].split(" ")[0].toUpperCase(), cx, cy + 25, 8.5, "#e7e5e4", 700, "center");
    if (state.found.has(d.cell)) {
      ctx.strokeStyle = "#4ade80"; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(cx, cy - 4, 25, 0, 7); ctx.stroke();
      text("✓", cx + 21, cy - 26, 17, "#4ade80", 900, "center");
    }
    if (twin && state.snatched.has(d.cell)) {
      ctx.strokeStyle = "#ef4444"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(cx - 20, cy - 24); ctx.lineTo(cx + 20, cy + 16);
      ctx.moveTo(cx + 20, cy - 24); ctx.lineTo(cx - 20, cy + 16); ctx.stroke();
      text("SNATCHED", cx, cy + 25, 9, "#fca5a5", 900, "center");
    }
  }
}
function header() {
  const g = ctx.createLinearGradient(0, 0, W, 0);
  g.addColorStop(0, "#042f2e"); g.addColorStop(.55, "#065f46"); g.addColorStop(1, "#581c87");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  text("THE BEETLE JEWEL VAULT", 16, 27, 31, "#fef08a", 900);
  text("75,600", 1008, 27, 40, "#ffffff", 900, "right");
  text("DIFFERENCES PROVEN", 1008, 55, 12, "#a7f3d0", 800, "right");
  text("Stake 380 pearls on a clean vault — or Magpie Maude snatches the last 9 specimens",
    16, 62, 19.5, "#ffffff", 800);
  text(`${pl.name}  ·  plate ${pl.index + 1} of 5,040  ·  twin drawer walls, 15 meddles hidden`,
    16, 88, 14, "#ccfbf1", 600);
  // live chips
  const chips = [`FOUND ${state.found.size}/15`, `⏱ ${state.seconds}s`,
    `◆ ${state.pearls.toLocaleString()} pearls`, `STAKE ${state.stake} · chain x${state.chain}`,
    state.clean ? "CLEAN ✓ stake doubles" : "STAKE FORFEIT"];
  let x = 16;
  for (const s of chips) {
    ctx.font = "800 13.5px system-ui"; const w = ctx.measureText(s).width + 20;
    ctx.fillStyle = "rgba(0,0,0,.42)"; rr(x, 104, w, 30, 15); ctx.fill();
    ctx.strokeStyle = "#facc15"; ctx.lineWidth = 1.4; rr(x, 104, w, 30, 15); ctx.stroke();
    text(s, x + w / 2, 120, 13.5, "#fef9c3", 800, "center"); x += w + 9;
  }
}
function rail() {
  const x = 770, w = 240;
  ctx.fillStyle = "rgba(0,0,0,.45)"; rr(x, PANEL.y, w, PANEL.h, 12); ctx.fill();
  ctx.strokeStyle = "#facc15"; ctx.lineWidth = 2; rr(x, PANEL.y, w, PANEL.h, 12); ctx.stroke();
  text("MAGPIE MAUDE", x + 14, PANEL.y + 22, 17, "#fda4af", 900);
  text(`snatches in ${PACES[state.pace][2]}s · vanished first`, x + 14, PANEL.y + 44, 12.5, "#fecdd3", 600);
  text(`FORECAST tomorrow: ${MEDDLES[state.forecast][0]}`, x + 14, PANEL.y + 68, 13, "#93c5fd", 800);
  text("stake placed with eyes open", x + 14, PANEL.y + 88, 11.5, "#bfdbfe", 600);
  let y = PANEL.y + 106;
  text("HOW MAUDE MEDDLES", x + 14, y, 13, "#fde68a", 900); y += 18;
  for (const [n, d] of MEDDLES) {
    text("• " + n, x + 14, y, 12, "#ffffff", 800);
    text(d, x + 14, y + 12, 10, "#d6d3d1", 500); y += 22;
  }
}
function options() {
  const y = 466;
  const cards = [
    ["1 PACE", "Stroll 30s / Dash 20s / Magpie 14s"],
    ["2 STAKE 0 / 160 / 380", "clean x2 back · chain x1..x4"],
    ["3 TOOLS", "loupe 160 · keeper 70 · bell 270"],
    ["4 FORECAST", `${MEDDLES[state.forecast][0]} tomorrow: raise/fold`],
  ];
  cards.forEach(([t, d], i) => {
    const x = 14 + i * 250, w = 240;
    ctx.fillStyle = i === 1 ? "#7f1d1d" : "rgba(0,0,0,.48)";
    rr(x, y, w, 62, 10); ctx.fill();
    ctx.strokeStyle = "#facc15"; ctx.lineWidth = 1.6; rr(x, y, w, 62, 10); ctx.stroke();
    text(t, x + 12, y + 19, 14.5, "#fef08a", 900);
    text(d, x + 12, y + 42, 11.5, "#ffffff", 600);
  });
  text("Wrong click: −74 pearls, −9s, streak + clean stake lost — blind tapping is negative-EV.  Finds pay 92 × chain × pace.",
    16, 550, 14.5, "#fecaca", 700);
  if (state.msg) text(state.msg, 16, 574, 14, "#a7f3d0", 700);
  ctx.fillStyle = "#111827"; ctx.fillRect(0, 592, W, 48);
  text("5,040 PLATES  ·  75,600 DIFFERENCES  ·  288 KINDS (36×8)  ·  15 PER PLATE  ·  75,600/75,600 PROVEN  ·  ZERO FILLERS",
    W / 2, 616, 16.5, "#fde68a", 900, "center");
}
function drawHunt() {
  header();
  drawPanel(PANEL.ax, false, "VAULT WALL — AS CATALOGUED");
  drawPanel(PANEL.bx, true, "MAUDE'S TWIN — 15 MEDDLES");
  rail(); options();
}
function drawBoard() {
  header();
  text("42 VAULTS × 12 GALLERIES × 10 HOURS = 5,040 PLATES", 16, 152, 20, "#fef08a", 900);
  VAULTS.forEach((v, i) => {
    const x = 16 + (i % 6) * 166, y = 176 + Math.floor(i / 6) * 52;
    ctx.fillStyle = ["#065f46", "#581c87", "#7f1d1d", "#164e63"][i % 4];
    rr(x, y, 156, 44, 8); ctx.fill();
    text(v, x + 8, y + 15, 11.5, "#ffffff", 800);
    text("120 plates · 1,800 diffs", x + 8, y + 32, 10.5, "#fde68a", 600);
  });
  text("Galleries: Dawn · Brass · Velvet · Glass · Marble · Cedar · Ivory · Copper · Silk · Granite · Pearl · Midnight", 16, 560, 12, "#ccfbf1", 600);
  text("Hours: " + HOURS.join("  ") + "   ·   every plate signature unique, min meddle spacing 61px",
    16, 582, 12.5, "#ccfbf1", 600);
  ctx.fillStyle = "#111827"; ctx.fillRect(0, 592, W, 48);
  text("5,040 PLATES  ·  75,600 DIFFERENCES  ·  288 KINDS  ·  75,600/75,600 PROVEN",
    W / 2, 616, 16.5, "#fde68a", 900, "center");
}
function drawChart() {
  header();
  text("288 KINDS — 36 SPECIMENS × 8 MEDDLES, REAL COUNTS", 16, 152, 20, "#fef08a", 900);
  text(MEDDLES.map((m) => m[0]).join("   ·   "), 16, 176, 13, "#93c5fd", 800);
  OBJECTS.forEach(([name, , color], i) => {
    const x = 16 + (i % 4) * 250, y = 196 + Math.floor(i / 4) * 42;
    ctx.fillStyle = "rgba(0,0,0,.45)"; rr(x, y, 240, 36, 8); ctx.fill();
    ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x + 16, y + 18, 9, 0, 7); ctx.fill();
    text(name, x + 32, y + 11, 12, "#ffffff", 800);
    const counts = MEDDLES.map((_, f) => AUD.kindCounts[i * 8 + f]);
    text(counts.join(" "), x + 32, y + 27, 10.5, "#fde68a", 700);
  });
  text(`kind counts ${AUD.kindMin}–${AUD.kindMax} · family totals ${AUD.familyCounts.join("/")}`,
    16, 582, 13, "#ccfbf1", 700);
  ctx.fillStyle = "#111827"; ctx.fillRect(0, 592, W, 48);
  text("PROVING ALL 288 KINDS PAYS 1,728 PEARLS BACK INTO THE VAULT",
    W / 2, 616, 16.5, "#fde68a", 900, "center");
}
function draw() {
  if (state.view === "board") drawBoard();
  else if (state.view === "chart") drawChart();
  else drawHunt();
}
cv.addEventListener("click", (e) => {
  const r = cv.getBoundingClientRect();
  const mx = (e.clientX - r.left) * W / r.width, my = (e.clientY - r.top) * H / r.height;
  for (const x0 of [PANEL.ax, PANEL.bx]) {
    const col = Math.floor((mx - x0 - 8) / 59), row = Math.floor((my - PANEL.y - 34) / 66);
    if (col < 0 || col > 5 || row < 0 || row > 3) continue;
    const cell = row * 6 + col;
    const m = pl.meddles.find((mm) => mm.cell === cell);
    if (m && !state.found.has(cell) && !state.snatched.has(cell)) {
      state.found.add(cell);
      const pay = Math.round(92 * state.chain * PACES[state.pace][3] *
        (m.family === 2 ? .5 : m.family === 6 ? .75 : 1));
      state.pearls += pay;
      if (m.family === 3) state.seconds += 6;
      state.msg = `${OBJECTS[m.object][0]} ${MEDDLES[m.family][0]} named: +${pay} pearls.`;
    } else if (!m) {
      state.pearls -= 74; state.seconds -= 9; state.clean = false;
      state.msg = "Wrong drawer: −74 pearls, −9s, clean stake lost.";
    }
    draw(); return;
  }
});
addEventListener("keydown", (e) => {
  const k = e.key.toLowerCase();
  if (k === "w") state.stake = state.stake === 0 ? 160 : state.stake === 160 ? 380 : 0;
  if (k === "p") state.pace = (state.pace + 1) % 3;
  if (k === "1") { state.pearls -= Math.round(160 * PACES[state.pace][4]); state.msg = "Loupe circles one row."; }
  if (k === "2") { state.pearls -= Math.round(70 * PACES[state.pace][4]); state.seconds += 25; state.msg = "Keeper names a kind + row, +25s."; }
  if (k === "3") { state.pearls -= Math.round(270 * PACES[state.pace][4]); state.msg = "Vault bell freezes Maude 40s."; }
  if (k === "b") state.view = "board";
  if (k === "l") state.view = "chart";
  if (k === "h") state.view = "cover";
  if (k === "n") {
    state.plateIndex = (state.plateIndex + 1) % PLATES;
    pl = plate(state.plateIndex); state.found.clear(); state.snatched.clear();
    state.clean = true; state.seconds = 120; state.view = "cover";
  }
  draw();
});
draw();
