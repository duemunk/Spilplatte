useFont("tusch");
window.HI_RES = true;

var theme = { background: "#1e3a5f", accent: "#9fd3ff", text: "#fff", snow: "#eef5fb" };

var phase = "klar"; // klar | loeb | fanget
var t = 0;

var deer = { x: 512, y: 360, jumpT: 0, stumbleT: 0 };
var JUMP_TIME = 0.75;

var LEFT_GRIP = { x: 150, y: 620 };
var RIGHT_GRIP = { x: 874, y: 620 };
var hornL = { held: false, gx: 0, gy: 0, x: 0, y: 0 };
var hornR = { held: false, gx: 0, gy: 0, x: 0, y: 0 };
var JUMP_BTN = { x: 412, y: 640, w: 200, h: 110 };
var jumpDown = false;
var AGAIN_BTN = { x: 352, y: 520, w: 320, h: 100 };

var RADAR = { x: 930, y: 100, r: 78 };

var gap = 30; // metres between reindeer and wolves
var MAX_GAP = 60;
var wolfSpeed = 9.2;
var metres = 0;
var coinsRun = 0;
var coins = 0;
var record = 0;

var obstacles = [];
var spawnIn = 1;
var trees = [];
var marks = [];
var popups = [];
var wolves = [{ dx: -90, phase: 0 }, { dx: 0, phase: 2 }, { dx: 90, phase: 4 }];

function setup() {
  coins = load("penge", 0);
  record = load("rekord", 0);
  for (var i = 0; i < 8; i++) {
    trees.push({ x: 55, y: i * 110 });
    trees.push({ x: 969, y: i * 110 + 55 });
  }
  for (var j = 0; j < 14; j++) marks.push({ x: random(170, 854), y: random(0, 768) });
  reset();
}

function reset() {
  phase = "klar";
  deer.x = 512; deer.jumpT = 0; deer.stumbleT = 0;
  gap = 30; wolfSpeed = 9.2; metres = 0; coinsRun = 0;
  obstacles.length = 0; popups.length = 0; spawnIn = 1.2;
  hornL.held = false; hornR.held = false; jumpDown = false;
}

function heldCount() { return (hornL.held ? 1 : 0) + (hornR.held ? 1 : 0); }

function steering() {
  var n = heldCount();
  if (n === 0) return 0;
  var dx = 0;
  if (hornL.held) dx += hornL.x - hornL.gx;
  if (hornR.held) dx += hornR.x - hornR.gx;
  dx /= n;
  if (n === 2) dx += ((hornL.gy - hornL.y) - (hornR.gy - hornR.y)) * 0.8;
  return Math.max(-160, Math.min(160, dx));
}

function speedFactor() {
  var n = heldCount();
  var f = n === 2 ? 1 : n === 1 ? 0.8 : 0.45;
  if (deer.stumbleT > 0) f *= 0.45;
  return f;
}

function update(dt) {
  t += dt;
  if (phase !== "loeb") return;

  var f = speedFactor();
  var deerSpeed = 10 * f;
  metres += deerSpeed * dt;
  wolfSpeed += 0.015 * dt;
  gap += (deerSpeed - wolfSpeed) * dt;
  if (gap > MAX_GAP) gap = MAX_GAP;
  if (gap <= 0) { caught(); return; }

  deer.x += steering() * 4 * dt;
  deer.x = Math.max(185, Math.min(839, deer.x));
  if (deer.jumpT > 0) deer.jumpT -= dt;
  if (deer.stumbleT > 0) deer.stumbleT -= dt;

  var scroll = 330 * f * (1 + metres / 2000);
  var i;
  for (i = 0; i < trees.length; i++) {
    trees[i].y += scroll * dt;
    if (trees[i].y > 820) trees[i].y -= 880;
  }
  for (i = 0; i < marks.length; i++) {
    marks[i].y += scroll * dt;
    if (marks[i].y > 780) { marks[i].y -= 800; marks[i].x = random(170, 854); }
  }

  spawnIn -= dt * f;
  if (spawnIn <= 0) {
    spawnIn = random(0.9, 1.6) / (1 + metres / 3000);
    var kinds = ["stamme", "sne", "sten"];
    obstacles.push({ kind: kinds[Math.floor(random(0, 3))], x: random(220, 804), y: -60, done: false });
  }

  for (i = obstacles.length - 1; i >= 0; i--) {
    var o = obstacles[i];
    o.y += scroll * dt;
    var half = o.kind === "stamme" ? 85 : 40;
    if (!o.done && Math.abs(o.y - deer.y) < 30 && Math.abs(o.x - deer.x) < half + 25) {
      o.done = true;
      if (deer.jumpT > 0) {
        coinsRun += 5;
        popups.push({ x: o.x, y: o.y - 40, life: 1 });
        sfx("mont");
      } else {
        deer.stumbleT = 1;
        sfx("bump");
      }
    }
    if (o.y > 820) obstacles.splice(i, 1);
  }

  for (i = popups.length - 1; i >= 0; i--) {
    popups[i].life -= dt;
    popups[i].y -= 60 * dt;
    if (popups[i].life <= 0) popups.splice(i, 1);
  }
}

function caught() {
  phase = "fanget";
  coins += coinsRun;
  save("penge", coins);
  var m = Math.floor(metres);
  if (m > record) { record = m; save("rekord", record); }
  hornL.held = false; hornR.held = false;
  sfx("tab");
}

function jump() {
  if (deer.jumpT > 0 || phase !== "loeb") return;
  deer.jumpT = JUMP_TIME;
  sfx("hop");
}

// ---------- drawing ----------

function ellipse(x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function line(x1, y1, x2, y2, width, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function draw() {
  clear(theme.snow);
  var i;
  for (i = 0; i < marks.length; i++) box(marks[i].x, marks[i].y, 6, 26, "#d6e6f5");
  box(0, 0, 150, 768, "#dfeaf3");
  box(874, 0, 150, 768, "#dfeaf3");
  for (i = 0; i < trees.length; i++) emoji("🌲", trees[i].x, trees[i].y, 90);

  for (i = 0; i < obstacles.length; i++) drawObstacle(obstacles[i]);

  drawWolves();
  drawSquirrel(deer.x - 165, deer.y - 30 + Math.sin(t * 2.2) * 14);
  drawWeasel(deer.x + 125, deer.y + 40);
  drawDeer();

  for (i = 0; i < popups.length; i++) text("+5 💰", popups[i].x, popups[i].y, 40, "#b7791f");

  drawHud();
  drawControls();

  if (phase === "klar") {
    box(212, 150, 600, 200, "rgba(30,58,95,0.85)");
    text("🐺 Løb fra ulvene!", 512, 200, 54, "#fff");
    text("👆 Hold på hornene for at løbe", 512, 262, 34, theme.accent);
    text("Hop over ting og få 💰", 512, 312, 34, "#ffd34e");
  }
  if (phase === "fanget") drawCaught();
}

function drawObstacle(o) {
  if (o.kind === "stamme") {
    box(o.x - 85, o.y - 18, 170, 36, "#7b4a22");
    circle(o.x - 85, o.y, 18, "#c08a52");
    circle(o.x + 85, o.y, 18, "#c08a52");
  } else if (o.kind === "sne") {
    emoji("⛄", o.x, o.y - 10, 80);
  } else {
    circle(o.x, o.y, 36, "#8a94a0");
    circle(o.x - 10, o.y - 10, 14, "#a9b2bc");
  }
}

function drawDeer() {
  var x = deer.x, y = deer.y;
  var lift = 0;
  if (deer.jumpT > 0) lift = Math.sin((1 - deer.jumpT / JUMP_TIME) * Math.PI);
  ellipse(x, y + 10, 40 - lift * 10, 60 - lift * 12, "rgba(60,90,120,0.25)");
  var s = 1 + lift * 0.35;
  ctx.save();
  ctx.translate(x, y - lift * 30);
  ctx.scale(s, s);
  if (deer.stumbleT > 0) ctx.rotate(Math.sin(t * 30) * 0.12);
  var leg = lift > 0 ? 0 : Math.sin(t * 14) * 10;
  ellipse(-30, -28 + leg, 8, 14, "#4a2f17");
  ellipse(30, -28 - leg, 8, 14, "#4a2f17");
  ellipse(-28, 30 - leg, 8, 14, "#4a2f17");
  ellipse(28, 30 + leg, 8, 14, "#4a2f17");
  ellipse(0, 0, 34, 56, "#8b5a2b");
  ellipse(0, 40, 22, 16, "#f3ead8");
  ellipse(0, -62, 20, 26, "#9c6a38");
  circle(0, -86, 9, "#2b1a0c");
  drawAntlers(0, -66, 1);
  ctx.restore();
}

function drawAntlers(x, y, k) {
  var c = "#d9c39a";
  line(x - 8 * k, y, x - 40 * k, y - 30 * k, 7 * k, c);
  line(x - 40 * k, y - 30 * k, x - 44 * k, y - 60 * k, 6 * k, c);
  line(x - 30 * k, y - 22 * k, x - 20 * k, y - 50 * k, 5 * k, c);
  line(x - 40 * k, y - 30 * k, x - 66 * k, y - 38 * k, 5 * k, c);
  line(x + 8 * k, y, x + 40 * k, y - 30 * k, 7 * k, c);
  line(x + 40 * k, y - 30 * k, x + 44 * k, y - 60 * k, 6 * k, c);
  line(x + 30 * k, y - 22 * k, x + 20 * k, y - 50 * k, 5 * k, c);
  line(x + 40 * k, y - 30 * k, x + 66 * k, y - 38 * k, 5 * k, c);
}

function drawSquirrel(x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(t * 3) * 0.3);
  var orange = "#e8742a";
  ctx.fillStyle = orange;
  ctx.beginPath();
  ctx.moveTo(-50, -20);
  ctx.lineTo(50, -20);
  ctx.lineTo(42, 40);
  ctx.lineTo(-42, 40);
  ctx.closePath();
  ctx.fill();
  circle(-50, -20, 9, "#c85a1a");
  circle(50, -20, 9, "#c85a1a");
  circle(-42, 40, 9, "#c85a1a");
  circle(42, 40, 9, "#c85a1a");
  ellipse(0, 52, 14, 30, "#d8661f");
  ellipse(0, 10, 24, 34, orange);
  ellipse(0, 14, 15, 24, "#ffffff");
  circle(-14, -46, 9, orange);
  circle(14, -46, 9, orange);
  circle(0, -30, 22, orange);
  ellipse(0, -25, 14, 13, "#ffffff");
  circle(-8, -33, 4, "#1a1a1a");
  circle(8, -33, 4, "#1a1a1a");
  circle(0, -22, 3, "#5a2d0c");
  ctx.restore();
}

function drawWeasel(x, y) {
  var hop = Math.abs(Math.sin(t * 8)) * 10;
  ellipse(x, y + 20, 16, 34, "rgba(60,90,120,0.2)");
  ellipse(x, y - hop, 15, 34, "#ffffff");
  line(x, y + 30 - hop, x + 6, y + 58 - hop, 8, "#ffffff");
  circle(x + 8, y + 62 - hop, 6, "#1a1a1a");
  circle(x, y - 38 - hop, 14, "#ffffff");
  circle(x - 9, y - 48 - hop, 5, "#ffffff");
  circle(x + 9, y - 48 - hop, 5, "#ffffff");
  circle(x - 5, y - 41 - hop, 2.5, "#1a1a1a");
  circle(x + 5, y - 41 - hop, 2.5, "#1a1a1a");
  circle(x, y - 50 - hop, 3, "#1a1a1a");
}

function wolfY() { return deer.y + 70 + gap * 25; }

function drawWolves() {
  var wy = wolfY();
  if (wy > 820) return;
  for (var i = 0; i < wolves.length; i++) {
    var w = wolves[i];
    emoji("🐺", deer.x + w.dx, wy + Math.sin(t * 9 + w.phase) * 8 + Math.abs(w.dx) * 0.3, 90);
  }
}

function drawHud() {
  text(Math.floor(metres) + " m", 512, 40, 44, theme.background);
  text("💰 " + (coins + coinsRun), 700, 40, 40, "#b7791f");

  circle(RADAR.x, RADAR.y, RADAR.r + 6, "#ffffff");
  var close = gap < 12;
  var ring = close && Math.floor(t * 6) % 2 === 0 ? "#e53e3e" : theme.background;
  circle(RADAR.x, RADAR.y, RADAR.r, ring);
  circle(RADAR.x, RADAR.y, RADAR.r - 8, "#2a4d78");
  circle(RADAR.x, RADAR.y, (RADAR.r - 8) * 0.5, "#335c8c");
  circle(RADAR.x, RADAR.y, 9, "#c08a52");
  var dist = Math.min(1, gap / MAX_GAP) * (RADAR.r - 16) + 10;
  for (var i = 0; i < wolves.length; i++) {
    circle(RADAR.x + wolves[i].dx * 0.18, RADAR.y + dist, 7, "#ff5a5a");
  }
  text("🐺 " + Math.max(0, Math.round(gap)) + " m", RADAR.x, RADAR.y + RADAR.r + 26, 26, theme.background);
}

function drawGrip(grip, horn, left) {
  var x = grip.x, y = grip.y;
  if (horn.held) { x += horn.x - horn.gx; y += horn.y - horn.gy; }
  var pulse = horn.held ? 0 : Math.sin(t * 4) * 6;
  circle(x, y, 95 + pulse, horn.held ? "rgba(159,211,255,0.55)" : "rgba(30,58,95,0.35)");
  var k = left ? -1 : 1;
  var c = "#d9c39a";
  line(x + 50 * k, y + 70, x - 10 * k, y - 10, 16, c);
  line(x - 10 * k, y - 10, x - 20 * k, y - 75, 13, c);
  line(x + 10 * k, y + 15, x + 45 * k, y - 45, 11, c);
  line(x - 10 * k, y - 10, x - 65 * k, y - 25, 11, c);
  if (!horn.held) text("👆", x, y + 10, 50);
}

function drawControls() {
  drawGrip(LEFT_GRIP, hornL, true);
  drawGrip(RIGHT_GRIP, hornR, false);
  var b = JUMP_BTN;
  var ready = deer.jumpT <= 0;
  box(b.x, b.y, b.w, b.h, jumpDown ? "#2f855a" : ready ? "#38a169" : "#7a9a88");
  text("⬆️ HOP", b.x + b.w / 2, b.y + b.h / 2, 46, "#fff");
}

function drawCaught() {
  box(212, 140, 600, 500, "rgba(30,58,95,0.92)");
  text("🐺 Ulvene fangede dig!", 512, 200, 52, "#fff");
  text("Du løb " + Math.floor(metres) + " m", 512, 275, 40, theme.accent);
  text("🏆 Rekord: " + record + " m", 512, 330, 36, "#ffd34e");
  text("💰 +" + coinsRun + "   (i alt " + coins + ")", 512, 395, 36, "#ffd34e");
  var b = AGAIN_BTN;
  box(b.x, b.y, b.w, b.h, "#38a169");
  text("🔁 Løb igen", b.x + b.w / 2, b.y + b.h / 2, 46, "#fff");
}

// ---------- touch ----------

function inBox(x, y, b) { return x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h; }

function grab(horn, x, y) {
  horn.held = true; horn.gx = x; horn.gy = y; horn.x = x; horn.y = y;
}

function nearestHeld(x, y) {
  var dl = hornL.held ? distance(x, y, hornL.x, hornL.y) : 1e9;
  var dr = hornR.held ? distance(x, y, hornR.x, hornR.y) : 1e9;
  if (dl === 1e9 && dr === 1e9) return null;
  return dl <= dr ? hornL : hornR;
}

function onTap(x, y) {
  if (phase === "fanget") {
    if (inBox(x, y, AGAIN_BTN)) { reset(); sfx("klik"); }
    return;
  }
  if (inBox(x, y, JUMP_BTN)) { jumpDown = true; jump(); return; }
  if (y < 420) return;
  if (x < 512 && !hornL.held) grab(hornL, x, y);
  else if (x >= 512 && !hornR.held) grab(hornR, x, y);
  else return;
  if (phase === "klar") phase = "loeb";
}

function onDrag(x, y) {
  var h = nearestHeld(x, y);
  if (!h) return;
  h.x = x; h.y = y;
}

function onRelease(x, y) {
  if (jumpDown && x >= JUMP_BTN.x - 40 && x <= JUMP_BTN.x + JUMP_BTN.w + 40 && y >= JUMP_BTN.y - 40) {
    jumpDown = false;
    return;
  }
  var h = nearestHeld(x, y);
  if (h) h.held = false;
}
