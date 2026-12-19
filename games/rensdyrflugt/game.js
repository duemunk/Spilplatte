useFont("tusch");
window.HI_RES = true;

var theme = { background: "#1e3a5f", accent: "#9fd3ff", text: "#fff", snow: "#eef5fb" };

var phase = "klar"; // klar | loeb | fanget | butik | bank
var t = 0;

var deer = { x: 512, y: 360, jumpT: 0, stumbleT: 0, heading: 0 };
var JUMP_TIME = 0.75;

var LEFT_GRIP = { x: 150, y: 620 };
var RIGHT_GRIP = { x: 874, y: 620 };
var hornL = { held: false, gx: 0, gy: 0, x: 0, y: 0 };
var hornR = { held: false, gx: 0, gy: 0, x: 0, y: 0 };
var JUMP_BTN = { x: 412, y: 640, w: 200, h: 110 };
var jumpDown = false;
var AGAIN_BTN = { x: 232, y: 490, w: 270, h: 90 };
var SHOP_BTN2 = { x: 522, y: 490, w: 270, h: 90 };
var BANK_BTN2 = { x: 377, y: 595, w: 270, h: 90 };
var SHOP_BTN = { x: 252, y: 330, w: 250, h: 76 };
var BANK_BTN = { x: 522, y: 330, w: 250, h: 76 };
var DEPOSIT_BTN = { x: 132, y: 420, w: 360, h: 100 };
var WITHDRAW_BTN = { x: 532, y: 420, w: 360, h: 100 };
var BANK_RUNS = 3;
var bank = 0;
var bankRuns = 0;
var bankDoubled = false;
var CLOSE_BTN = { x: 940, y: 16, w: 64, h: 64 };
var RUN_BTN = { x: 362, y: 640, w: 300, h: 100 };

var DEERS = [
  { navn: "Brun", pris: 0, body: "#8b5a2b", head: "#9c6a38", nose: "#2b1a0c", spots: "#f3ead8" },
  { navn: "Hvid", pris: 50, body: "#f2f2f2", head: "#ffffff", nose: "#555555", spots: "" },
  { navn: "Rudolf", pris: 100, body: "#7a4a22", head: "#8b5a2b", nose: "#ff2a2a", spots: "#f3ead8" },
  { navn: "Sølv", pris: 150, body: "#9aa5b1", head: "#b4bec8", nose: "#333333", spots: "#e8edf2" },
  { navn: "Sort", pris: 200, body: "#2d2a28", head: "#3d3936", nose: "#111111", spots: "#8a8178" },
  { navn: "Guld", pris: 400, body: "#d4a017", head: "#e6b82e", nose: "#7a5a00", spots: "#fff3b0" }
];
var THINGS = [
  { id: "kane", navn: "Kane", e: "🛷", pris: 150 },
  { id: "hue", navn: "Nissehue", e: "🎅", pris: 50 },
  { id: "klokke", navn: "Klokke", e: "🔔", pris: 40 },
  { id: "toerklaede", navn: "Tørklæde", e: "🧣", pris: 80 },
  { id: "lys", navn: "Lys i gevir", e: "✨", pris: 120 }
];
var chosenDeer = 0;
var ownedDeer = [0];
var boughtThings = [];
var wornThings = [];
var shopMsg = "";
var shopMsgT = 0;

var bellStep = 0;
var bellWait = 0.5;

var wolfTrips = [];
var wolfSlowT = 0;
var nextRiver = 120;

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
  chosenDeer = load("rensdyr", 0);
  ownedDeer = load("ejerRensdyr", [0]);
  boughtThings = load("koebt", []);
  wornThings = load("paa", []);
  bank = load("bank", 0);
  bankRuns = load("bankTure", 0);
  if (!DEERS[chosenDeer] || ownedDeer.indexOf(chosenDeer) < 0) chosenDeer = 0;
  for (var i = 0; i < 8; i++) {
    trees.push({ x: 55, y: i * 110 });
    trees.push({ x: 969, y: i * 110 + 55 });
  }
  for (var j = 0; j < 14; j++) marks.push({ x: random(170, 854), y: random(0, 768) });
  reset();
}

function reset() {
  phase = "klar";
  deer.x = 512; deer.jumpT = 0; deer.stumbleT = 0; deer.heading = 0;
  gap = 30; wolfSpeed = 9.2; metres = 0; coinsRun = 0;
  obstacles.length = 0; popups.length = 0; spawnIn = 1.2;
  wolfTrips.length = 0; wolfSlowT = 0; nextRiver = random(90, 140);
  hornL.held = false; hornR.held = false; jumpDown = false;
}

function heldCount() { return (hornL.held ? 1 : 0) + (hornR.held ? 1 : 0); }

// Like a bicycle handlebar: push one horn forward and pull the other back to turn.
function barAngle() {
  var a = 0;
  if (hornL.held && hornR.held) {
    var before = Math.atan2(hornR.gy - hornL.gy, hornR.gx - hornL.gx);
    var now = Math.atan2(hornR.y - hornL.y, hornR.x - hornL.x);
    a = (now - before) * 2.5;
  } else if (hornL.held) a = (hornL.gy - hornL.y) / 150;
  else if (hornR.held) a = (hornR.y - hornR.gy) / 150;
  return Math.max(-0.7, Math.min(0.7, a));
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
  if (wolfSlowT > 0) wolfSlowT -= dt;
  gap += (deerSpeed - wolfSpeed * (wolfSlowT > 0 ? 0.4 : 1)) * dt;
  if (gap > MAX_GAP) gap = MAX_GAP;
  if (gap <= 0) { caught(); return; }

  deer.heading += (barAngle() - deer.heading) * Math.min(1, dt * 6);
  deer.x += Math.sin(deer.heading) * 650 * dt;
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

  if (metres >= nextRiver) {
    nextRiver = metres + random(110, 190);
    obstacles.push({ kind: "flod", x: 512, y: -70, done: false });
    spawnIn = Math.max(spawnIn, 0.8);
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
    var river = o.kind === "flod";
    var half = river ? 2000 : o.kind === "stamme" ? 85 : 40;
    if (!o.done && Math.abs(o.y - deer.y) < 30 && Math.abs(o.x - deer.x) < half + 25) {
      o.done = true;
      wolfTrips.push({ wait: gap / 10, slow: river ? 1.8 : 1 });
      if (deer.jumpT > 0) {
        var won = river ? 10 : 5;
        coinsRun += won;
        coins += won;
        save("penge", coins);
        popups.push({ x: river ? deer.x : o.x, y: deer.y - 70, life: 1, txt: "+" + won + " 💰", color: "#b7791f" });
        sfx("mont");
      } else {
        deer.stumbleT = river ? 1.6 : 1;
        if (river) popups.push({ x: deer.x, y: deer.y - 70, life: 1, txt: "💦 Plask!", color: "#2b6cb0" });
        sfx(river ? "boing" : "bump");
      }
    }
    if (o.y > 820) obstacles.splice(i, 1);
  }

  if (wears("klokke", wornThings)) {
    bellWait -= dt;
    if (bellWait <= 0) {
      ring(bellStep % 2 === 0);
      bellStep++;
      bellWait = bellStep % 4 === 0 ? 1.6 : 0.4;
    }
  }

  for (i = wolfTrips.length - 1; i >= 0; i--) {
    wolfTrips[i].wait -= dt;
    if (wolfTrips[i].wait <= 0) {
      wolfSlowT = Math.max(wolfSlowT, wolfTrips[i].slow);
      popups.push({ x: RADAR.x - 20, y: RADAR.y + RADAR.r + 60, life: 1.2, txt: "🐺 snublede!", color: "#2f855a" });
      wolfTrips.splice(i, 1);
    }
  }

  for (i = popups.length - 1; i >= 0; i--) {
    popups[i].life -= dt;
    popups[i].y -= 60 * dt;
    if (popups[i].life <= 0) popups.splice(i, 1);
  }
}

function caught() {
  phase = "fanget";

  save("penge", coins);
  bankDoubled = false;
  if (bank > 0) {
    bankRuns++;
    if (bankRuns >= BANK_RUNS) { bank *= 2; bankRuns = 0; bankDoubled = true; save("bank", bank); }
    save("bankTure", bankRuns);
  }
  var m = Math.floor(metres);
  if (m > record) { record = m; save("rekord", record); }
  hornL.held = false; hornR.held = false;
  sfx("tab");
}

// Ding (high) or dong (low): a tone plus a softer overtone sounds like a bell.
function ring(high) {
  var pitch = high ? 1318 : 988;
  beep(pitch, 0.7);
  beep(pitch * 2, 0.35);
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
  if (phase === "butik") { drawShop(); return; }
  if (phase === "bank") { drawBank(); return; }
  for (i = 0; i < marks.length; i++) box(marks[i].x, marks[i].y, 6, 26, "#d6e6f5");
  box(0, 0, 150, 768, "#dfeaf3");
  box(874, 0, 150, 768, "#dfeaf3");
  for (i = 0; i < obstacles.length; i++) if (obstacles[i].kind === "flod") drawRiver(obstacles[i].y);
  for (i = 0; i < trees.length; i++) emoji("🌲", trees[i].x, trees[i].y, 90);

  for (i = 0; i < obstacles.length; i++) if (obstacles[i].kind !== "flod") drawObstacle(obstacles[i]);

  drawWolves();
  drawSquirrel(deer.x - 165, deer.y - 30 + Math.sin(t * 2.2) * 14);
  drawWeasel(deer.x + 125, deer.y + 40);
  drawDeer();

  for (i = 0; i < popups.length; i++) text(popups[i].txt, popups[i].x, popups[i].y, 40, popups[i].color);

  drawHud();
  drawControls();

  if (phase === "klar") {
    box(212, 120, 600, 300, "rgba(30,58,95,0.88)");
    text("🐺 Løb fra ulvene!", 512, 170, 54, "#fff");
    text("👆 Hold på hornene for at løbe", 512, 232, 34, theme.accent);
    text("Hop over ting og floder og få 💰", 512, 284, 34, "#ffd34e");
    drawButton(SHOP_BTN, "🛒 Butik", "#d69e2e");
    drawButton(BANK_BTN, "🏦 Bank", "#805ad5");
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
  ctx.rotate(deer.heading * 0.8 + (deer.stumbleT > 0 ? Math.sin(t * 30) * 0.12 : 0));
  drawDeerBody(DEERS[chosenDeer], wornThings, lift > 0 ? 0 : Math.sin(t * 14) * 10);
  ctx.restore();
}

function wears(id, list) { return list.indexOf(id) >= 0; }

function drawDeerBody(skin, things, leg) {
  if (wears("kane", things)) {
    line(-18, 30, -34, 84, 4, "#f6c453");
    line(18, 30, 34, 84, 4, "#f6c453");
    box(-46, 84, 92, 74, "#c53030");
    box(-36, 100, 72, 22, "#7a1f1f");
    line(-52, 80, -52, 166, 6, "#f6c453");
    line(52, 80, 52, 166, 6, "#f6c453");
  }
  ellipse(-24, -24 + leg, 7, 12, "#4a2f17");
  ellipse(24, -24 - leg, 7, 12, "#4a2f17");
  ellipse(-22, 24 - leg, 7, 12, "#4a2f17");
  ellipse(22, 24 + leg, 7, 12, "#4a2f17");
  ellipse(0, 0, 28, 44, skin.body);
  if (skin.spots) {
    circle(-10, -8, 5, skin.spots);
    circle(9, 6, 5, skin.spots);
    circle(-6, 18, 4, skin.spots);
  }
  ellipse(0, 34, 17, 12, "#f3ead8");
  if (wears("toerklaede", things)) {
    ellipse(0, -28, 26, 9, "#e53e3e");
    box(10, -28, 10, 28, "#e53e3e");
  }
  ellipse(0, -50, 26, 28, skin.head);
  circle(0, -76, 9, skin.nose);
  if (wears("klokke", things)) emoji("🔔", 0, -24, 26);
  drawAntlers(0, -58, 0.6);
  if (wears("hue", things)) {
    circle(0, -48, 17, "#d62828");
    circle(0, -30, 7, "#ffffff");
  }
  if (wears("lys", things)) {
    var on = Math.floor(t * 4) % 2;
    circle(-26, -94, 6, on ? "#ffd34e" : "#ff5a5a");
    circle(26, -94, 6, on ? "#ff5a5a" : "#ffd34e");
    circle(-40, -81, 6, on ? "#7ee081" : "#9fd3ff");
    circle(40, -81, 6, on ? "#9fd3ff" : "#7ee081");
  }
}

function drawRiver(y) {
  box(0, y - 58, 1024, 116, "#c9dcea");
  box(0, y - 48, 1024, 96, "#3b82c4");
  for (var i = 0; i < 6; i++) {
    var rx = ((i * 190 + t * 60) % 1100) - 60;
    box(rx, y - 20 + (i % 2) * 30, 70, 6, "#8cc4ef");
  }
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
    var wx = deer.x + w.dx;
    var y = wy + Math.sin(t * 9 + w.phase) * 8 + Math.abs(w.dx) * 0.3;
    emoji("🐺", wx, y, 90);
    if (wolfSlowT > 0) emoji("💫", wx, y - 55, 40);
  }
}

function drawHud() {
  text(Math.floor(metres) + " m", 512, 40, 44, theme.background);
  text("💰 " + coins, 700, 40, 40, "#b7791f");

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
  var x = horn.held ? horn.x : grip.x;
  var y = horn.held ? horn.y : grip.y;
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
  box(212, 120, 600, 590, "rgba(30,58,95,0.92)");
  text("🐺 Ulvene fangede dig!", 512, 200, 52, "#fff");
  text("Du løb " + Math.floor(metres) + " m", 512, 275, 40, theme.accent);
  text("🏆 Rekord: " + record + " m", 512, 330, 36, "#ffd34e");
  text("💰 +" + coinsRun + "   (i alt " + coins + ")", 512, 395, 36, "#ffd34e");
  drawButton(AGAIN_BTN, "🔁 Løb igen", "#38a169");
  drawButton(SHOP_BTN2, "🛒 Butik", "#d69e2e");
  drawButton(BANK_BTN2, "🏦 Bank", "#805ad5");
  if (bankDoubled) text("🏦 Banken fordoblede dine penge! 🎉", 512, 452, 32, "#9ae6b4");
}

// ---------- bank ----------

function drawBank() {
  clear("#2d2350");
  text("🏦 Bank", 512, 48, 56, "#fff");
  drawButton(CLOSE_BTN, "✖️", "#44337a");
  text("Sæt penge i banken.", 512, 130, 36, "#e9d8fd");
  text("Når du har løbet " + BANK_RUNS + " ture, bliver de til det dobbelte! 🎉", 512, 178, 32, "#e9d8fd");
  text("💰 I lommen", 312, 260, 34, "#fff");
  text("" + coins, 312, 330, 64, "#ffd34e");
  text("🏦 I banken", 712, 260, 34, "#fff");
  text("" + bank, 712, 330, 64, "#9ae6b4");
  drawButton(DEPOSIT_BTN, "⬇️ Sæt alt ind", coins > 0 ? "#38a169" : "#5a5a7a");
  drawButton(WITHDRAW_BTN, "⬆️ Hæv alt", bank > 0 ? "#d69e2e" : "#5a5a7a");
  if (bank > 0) {
    var dots = "";
    for (var i = 0; i < BANK_RUNS; i++) dots += i < bankRuns ? "🦌" : "⚪";
    text("Ture: " + dots, 512, 570, 40, "#fff");
  }
  drawButton(RUN_BTN, "🦌 Løb!", "#38a169");
}

function bankTap(x, y) {
  if (inBox(x, y, CLOSE_BTN) || inBox(x, y, RUN_BTN)) { reset(); sfx("klik"); return; }
  if (inBox(x, y, DEPOSIT_BTN) && coins > 0) {
    if (bank === 0) bankRuns = 0;
    bank += coins; coins = 0;
    sfx("mont");
  } else if (inBox(x, y, WITHDRAW_BTN) && bank > 0) {
    coins += bank; bank = 0; bankRuns = 0;
    sfx("mont");
  } else return;
  save("penge", coins);
  save("bank", bank);
  save("bankTure", bankRuns);
}

function drawButton(b, label, color) {
  box(b.x, b.y, b.w, b.h, color);
  text(label, b.x + b.w / 2, b.y + b.h / 2, 42, "#fff");
}

// ---------- shop ----------

function deerTile(i) { return { x: 37 + i * 160, y: 140, w: 150, h: 180 }; }
function thingTile(i) { return { x: 47 + i * 190, y: 400, w: 170, h: 190 }; }

function drawShop() {
  clear(theme.background);
  text("🛒 Butik", 512, 48, 56, "#fff");
  text("💰 " + coins, 790, 48, 44, "#ffd34e");
  drawButton(CLOSE_BTN, "✖️", "#2a4d78");
  text("🦌 Rensdyr", 512, 112, 34, theme.accent);
  var i, b;
  for (i = 0; i < DEERS.length; i++) {
    b = deerTile(i);
    var mine = ownedDeer.indexOf(i) >= 0;
    box(b.x, b.y, b.w, b.h, i === chosenDeer ? "#38a169" : "#2a4d78");
    ctx.save();
    ctx.translate(b.x + b.w / 2, b.y + 86);
    ctx.scale(0.75, 0.75);
    drawDeerBody(DEERS[i], [], 0);
    ctx.restore();
    text(DEERS[i].navn, b.x + b.w / 2, b.y + 140, 28, "#fff");
    text(i === chosenDeer ? "✅" : mine ? "Vælg" : "💰 " + DEERS[i].pris, b.x + b.w / 2, b.y + 166, 26, "#ffd34e");
  }
  text("🎁 Ting til rensdyret", 512, 372, 34, theme.accent);
  for (i = 0; i < THINGS.length; i++) {
    b = thingTile(i);
    var th = THINGS[i];
    var bought = boughtThings.indexOf(th.id) >= 0;
    var on = wornThings.indexOf(th.id) >= 0;
    box(b.x, b.y, b.w, b.h, on ? "#38a169" : "#2a4d78");
    emoji(th.e, b.x + b.w / 2, b.y + 70, 76);
    text(th.navn, b.x + b.w / 2, b.y + 135, 28, "#fff");
    text(on ? "✅ På" : bought ? "Tag på" : "💰 " + th.pris, b.x + b.w / 2, b.y + 170, 26, "#ffd34e");
  }
  if (shopMsgT > t) text(shopMsg, 512, 612, 32, "#ffb4b4");
  drawButton(RUN_BTN, "🦌 Løb!", "#38a169");
}

function shopTap(x, y) {
  if (inBox(x, y, CLOSE_BTN) || inBox(x, y, RUN_BTN)) { reset(); sfx("klik"); return; }
  var i;
  for (i = 0; i < DEERS.length; i++) {
    if (!inBox(x, y, deerTile(i))) continue;
    if (ownedDeer.indexOf(i) < 0) {
      if (!pay(DEERS[i].pris)) return;
      ownedDeer.push(i);
      save("ejerRensdyr", ownedDeer);
    } else sfx("klik");
    chosenDeer = i;
    save("rensdyr", chosenDeer);
    return;
  }
  for (i = 0; i < THINGS.length; i++) {
    if (!inBox(x, y, thingTile(i))) continue;
    var id = THINGS[i].id;
    if (id === "klokke") { ring(true); setTimeout(function () { ring(false); }, 400); }
    if (boughtThings.indexOf(id) < 0) {
      if (!pay(THINGS[i].pris)) return;
      boughtThings.push(id);
      save("koebt", boughtThings);
      wornThings.push(id);
    } else {
      var at = wornThings.indexOf(id);
      if (at >= 0) wornThings.splice(at, 1); else wornThings.push(id);
      sfx("klik");
    }
    save("paa", wornThings);
    return;
  }
}

function pay(price) {
  if (coins < price) {
    shopMsg = "Du mangler " + (price - coins) + " 💰 — hop over flere ting!";
    shopMsgT = t + 2;
    sfx("bump");
    return false;
  }
  coins -= price;
  save("penge", coins);
  sfx("mont");
  return true;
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
  if (phase === "butik") { shopTap(x, y); return; }
  if (phase === "bank") { bankTap(x, y); return; }
  if (phase === "fanget") {
    if (inBox(x, y, AGAIN_BTN)) { reset(); sfx("klik"); }
    if (inBox(x, y, SHOP_BTN2)) { phase = "butik"; sfx("klik"); }
    if (inBox(x, y, BANK_BTN2)) { phase = "bank"; sfx("klik"); }
    return;
  }
  if (phase === "klar" && inBox(x, y, SHOP_BTN)) { phase = "butik"; sfx("klik"); return; }
  if (phase === "klar" && inBox(x, y, BANK_BTN)) { phase = "bank"; sfx("klik"); return; }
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
