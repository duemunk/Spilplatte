useFont("kridt");
window.HI_RES = true;

// ============================================================
//  Transportløb — vælg et køretøj, søg på dansk, kapløb mod AI
//  Verden er altid 1024 x 768. Styring: 8 knapper i en cirkel.
// ============================================================

var W = 1024;
var H = 768;

var theme = {
  grass: "#8bc34a",
  road: "#6f6f6f",
  roadEdge: "#4d4d4d",
  panel: "#262a3f",
  text: "#ffffff",
  dim: "#c9cde6",
  accent: "#ffd34e",
  player: "#43d17c",
  ai: "#ff5d5d",
  button: "#4f8ef7",
  dark: "#20242f"
};

// ---- Køretøjer (emoji skal være Unicode <= 11) ----
// speed = topfart, accel = acceleration, stunt = "hop" eller "nitro"
var CARS = [
  { e: "🚗", n: "Bil",         d: "Den klassiske bil. Hurtig og nem at køre.",           speed: 205, accel: 330, stunt: "nitro" },
  { e: "🚕", n: "Taxi",        d: "Gul taxi. Svider af sted med alle passagerer.",       speed: 200, accel: 320, stunt: "nitro" },
  { e: "🚙", n: "Jeep",        d: "Sej jeep. Hopper over alle forhindringer!",          speed: 195, accel: 310, stunt: "hop" },
  { e: "🚌", n: "Bus",         d: "Stor bus. Langsom, men plads til mange.",             speed: 175, accel: 260, stunt: "nitro" },
  { e: "🚑", n: "Ambulance",  d: "Farer af sted med blå blink og sirene.",                     speed: 210, accel: 340, stunt: "nitro" },
  { e: "🚒", n: "Brandbil",   d: "Ruller ud til branden. Nitro på slangerne!",           speed: 200, accel: 320, stunt: "nitro" },
  { e: "🚓", n: "Politibil",  d: "Politiets bil med blink. Nitro!",                      speed: 212, accel: 340, stunt: "nitro" },
  { e: "🚚", n: "Lastbil",    d: "Tung lastbil. Kraftig, men lidt tung at dreje.",         speed: 178, accel: 260, stunt: "nitro" },
  { e: "🚜", n: "Traktor",    d: "Traktor fra marken. Hop over forhindringer!",          speed: 180, accel: 270, stunt: "hop" },
  { e: "🏍️", n: "Knallert",   d: "Livlig knallert. Smidig og let at hoppe.",            speed: 215, accel: 350, stunt: "hop" },
  { e: "🛴", n: "Sparkcykel", d: "Sparkcykel. Fed at hoppe og trikke.",                  speed: 190, accel: 300, stunt: "hop" },
  { e: "🚲", n: "Cykel",      d: "Cykel med pedaler. Hop over forhindringer!",           speed: 185, accel: 290, stunt: "hop" },
  { e: "🏄", n: "Vandski",    d: "Vandski på bølgerne. Hop over bølgerne!",             speed: 200, accel: 320, stunt: "hop" },
  { e: "🚤", n: "Speedbåd",   d: "Speedbåd. Nitro hen over vandet!",                     speed: 218, accel: 345, stunt: "nitro" },
  { e: "🚂", n: "Lokomotiv",  d: "Damplokomotiv. Tung, men stærk på skinnerne.",         speed: 178, accel: 260, stunt: "nitro" },
  { e: "🚄", n: "Højtog",     d: "Højtog. Fart på skinnerne!",                          speed: 228, accel: 360, stunt: "nitro" },
  { e: "🚇", n: "Metro",      d: "Metro under jorden. Hurtig tunnelbane.",               speed: 205, accel: 330, stunt: "nitro" },
  { e: "✈️", n: "Fly",        d: "Fly i himlen. Suser over alt!",                        speed: 220, accel: 350, stunt: "nitro" },
  { e: "🚁", n: "Helikopter", d: "Helikopter. Kan svæve og boost!",                      speed: 210, accel: 340, stunt: "nitro" },
  { e: "🚀", n: "Raket",      d: "Raket. Rumfart — den hurtigste!",                      speed: 232, accel: 370, stunt: "nitro" },
  { e: "🐎", n: "Hest",       d: "Rid på en hest. Den hopper over alt!",                 speed: 210, accel: 340, stunt: "hop", dyr: true },
  { e: "🦄", n: "Enhjørning", d: "Magisk enhjørning med glitter-fart!",                 speed: 220, accel: 350, stunt: "nitro", dyr: true },
  { e: "🐪", n: "Kamel",      d: "Kamel fra ørkenen. Sej og stærk.",                     speed: 190, accel: 290, stunt: "hop", dyr: true },
  { e: "🐘", n: "Elefant",    d: "Kæmpe elefant. Tramper af sted!",                      speed: 180, accel: 260, stunt: "nitro", dyr: true },
  { e: "🦒", n: "Giraf",      d: "Giraf med lang hals. Ser langt frem.",                 speed: 195, accel: 300, stunt: "hop", dyr: true },
  { e: "🦓", n: "Zebra",      d: "Stribet zebra. Hurtig på savannen.",                   speed: 212, accel: 340, stunt: "hop", dyr: true },
  { e: "🐅", n: "Tiger",      d: "Vild tiger. Springer langt!",                          speed: 222, accel: 360, stunt: "hop", dyr: true },
  { e: "🦘", n: "Kænguru",    d: "Kænguru. Den er god til at hoppe!",                    speed: 205, accel: 330, stunt: "hop", dyr: true },
  { e: "🐢", n: "Skildpadde", d: "Langsom skildpadde — men med raket-nitro!",            speed: 160, accel: 240, stunt: "nitro", dyr: true },
  { e: "🐄", n: "Ko",         d: "Muuuh! En ko på vejen.",                               speed: 185, accel: 280, stunt: "hop", dyr: true },
  { e: "🦖", n: "Dinosaur",   d: "T-rex! Brøler og stormer frem.",                       speed: 218, accel: 350, stunt: "nitro", dyr: true },
  { e: "🐉", n: "Drage",      d: "Drage der flyver og spyr ild-nitro!",                  speed: 228, accel: 365, stunt: "nitro", dyr: true }
];
var showDyr = false;

// ---- Bane (vejen) ----
var TRACK = [];
var LEVELS = 12;
var level = 1;
var won = {};
var WORLDS = [
  { n: "Græs",  e: "🌳", bg: "#8bc34a", road: "#6f6f6f", edge: "#4d4d4d", obs: ["🚧", "💦"] },
  { n: "Ørken", e: "🏜️", bg: "#e6c27a", road: "#b98a4e", edge: "#8a6234", obs: ["🌵", "🐍"] },
  { n: "Sne",   e: "❄️", bg: "#eef4fa", road: "#a9b6c4", edge: "#7d8a99", obs: ["⛄", "🌲"] },
  { n: "Vand",  e: "🌊", bg: "#2f7fc8", road: "#78c2ef", edge: "#1d5f9e", obs: ["🦈", "🐙"] },
  { n: "By",    e: "🏙️", bg: "#8a929e", road: "#3b3f47", edge: "#23262c", obs: ["🚧", "🛢️"] }
];
var SHAPES = ["Zigzag", "Rundbane", "Slange"];
var world = WORLDS[0];
var seed = 1;
function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
function rr(a, b) { return a + rnd() * (b - a); }
var ROAD_W = 92;
var HIT_R = 88;

// ---- Tilstande ----
var phase = "garage";        // garage | soeg | baner | countdown | loeb | resultat
var query = "";
var selected = 0;

var hero = { x: 0, y: 0, speed: 0, wp: 1 };
var ai = { x: 0, y: 0, wp: 1 };
var aiCar = 0;
var obstacles = [];
var heldDir = null;          // {x,y} fra 8-knapperne
var lastDir = { x: 0, y: -1 };
var stuntType = null;        // "hop" | "nitro"
var stuntT = 0;
var stuntCd = 0;
var countdown = 0;
var lastCountNum = 4;
var goT = 0;
var resultWin = false;
var atGoal = false;
var WIN_BTN = { x: 512, y: 300, w: 360, h: 110 };
var time = 0;

// ---- 8-knapper (cirkel) ----
var PAD = { cx: 512, cy: 622, r: 100, btn: 34 };
var DIRS = [
  { x: 0, y: -1 },
  { x: 0.7071, y: -0.7071 },
  { x: 1, y: 0 },
  { x: 0.7071, y: 0.7071 },
  { x: 0, y: 1 },
  { x: -0.7071, y: 0.7071 },
  { x: -1, y: 0 },
  { x: -0.7071, y: -0.7071 }
];
function padButton(i) {
  var ang = (Math.PI / 4) * i - Math.PI / 2; // 0 = op
  return { x: PAD.cx + Math.cos(ang) * PAD.r, y: PAD.cy + Math.sin(ang) * PAD.r };
}

// ---- Tastatur (dansk) ----
var KB = [
  ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p", "å", "ø"],
  ["a", "s", "d", "f", "g", "h", "j", "k", "l", "æ"],
  ["z", "x", "c", "v", "b", "n", "m", "⌫"]
];
var KB_KEY = 60, KB_GAP = 12, KB_ROW_Y = [238, 314, 390];

// ============================================================
//  Hjælpere
// ============================================================
function rrect(x, y, w, h, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  ctx.fill();
}

// Venstre-justeret tekst (engine's text() er altid centreret)
function textL(words, x, y, size, color) {
  ctx.font = fontFor(size);
  ctx.fillStyle = color || "#fff";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(String(words), x, y);
}

function distToSegment(px, py, a, b) {
  var dx = b.x - a.x, dy = b.y - a.y;
  var len2 = dx * dx + dy * dy;
  var t = len2 ? ((px - a.x) * dx + (py - a.y) * dy) / len2 : 0;
  if (t < 0) t = 0;
  if (t > 1) t = 1;
  var cx = a.x + dx * t, cy = a.y + dy * t;
  return Math.sqrt((px - cx) * (px - cx) + (py - cy) * (py - cy));
}

function distToTrack(x, y) {
  var best = 1e9;
  for (var i = 0; i < TRACK.length - 1; i++) {
    var d = distToSegment(x, y, TRACK[i], TRACK[i + 1]);
    if (d < best) best = d;
  }
  return best;
}

function matches(car, q) {
  if (!q) return !car.dyr === !showDyr;
  return car.n.toLowerCase().indexOf(q.toLowerCase()) >= 0;
}

function filtered() {
  var out = [];
  for (var i = 0; i < CARS.length; i++) {
    if (matches(CARS[i], query)) out.push(i);
  }
  return out;
}

// ============================================================
//  Setup
// ============================================================
function setup() {
  phase = "garage";
  query = "";
  var saved = load("valgt", 0);
  selected = (typeof saved === "number" && saved >= 0 && saved < CARS.length) ? saved : 0;
  showDyr = !!CARS[selected].dyr;

  won = load("vundet", {}) || {};
  var savedLevel = load("bane", 1);
  buildLevel(savedLevel >= 1 && savedLevel <= LEVELS ? savedLevel : 1);
}

function buildLevel(n) {
  level = n;
  world = WORLDS[(n - 1) % WORLDS.length];
  seed = n * 7919 + 1;
  var shape = (n - 1) % SHAPES.length;
  var i;
  TRACK = [];
  if (shape === 0) {
    var leftFirst = rnd() < 0.5;
    TRACK.push({ x: rr(420, 600), y: 470 });
    for (i = 1; i < 5; i++) {
      var left = (i % 2 === 1) === leftFirst;
      TRACK.push({ x: left ? rr(190, 360) : rr(660, 830), y: 470 - i * 80 });
    }
    TRACK.push({ x: rr(400, 620), y: 70 });
  } else if (shape === 1) {
    var rx = rr(300, 350), ry = rr(170, 190), dirSign = rnd() < 0.5 ? 1 : -1;
    for (i = 0; i <= 10; i++) {
      var ang = Math.PI / 2 + dirSign * i * (Math.PI * 2 * 0.85 / 10);
      TRACK.push({ x: 512 + Math.cos(ang) * rx, y: 275 + Math.sin(ang) * ry });
    }
  } else {
    var amp = rr(220, 310), freq = rr(0.8, 1.2), ph = rr(0, 6.28), base = Math.sin(ph) * amp;
    for (i = 0; i <= 8; i++) {
      TRACK.push({ x: 512 + Math.sin(i * freq + ph) * amp - base * (1 - i / 8), y: 460 - i * 48.75 });
    }
  }
  obstacles = [];
  var count = Math.min(14, 2 + n);
  for (var k = 0, tries = 0; obstacles.length < count && tries < 200; tries++) {
    var seg = 1 + Math.floor(rnd() * (TRACK.length - 3));
    var a = TRACK[seg], b = TRACK[seg + 1];
    var t = rr(0.25, 0.75);
    var dx = b.x - a.x, dy = b.y - a.y;
    var len = Math.sqrt(dx * dx + dy * dy) || 1;
    var off = (rnd() < 0.5 ? 1 : -1) * rr(0, 30);
    var ox = a.x + dx * t - dy / len * off, oy = a.y + dy * t + dx / len * off;
    var crowded = false;
    for (var j = 0; j < obstacles.length; j++) {
      if (distance(ox, oy, obstacles[j].x, obstacles[j].y) < 90) crowded = true;
    }
    if (crowded) continue;
    obstacles.push({ x: ox, y: oy, r: 26, cool: 0, e: world.obs[k % 2] });
    k++;
  }
}

function startRace() {
  var oldAi = aiCar;
  hero.x = TRACK[0].x;
  hero.y = TRACK[0].y;
  hero.speed = 0;
  hero.wp = 1;
  aiCar = Math.floor(random(0, CARS.length));
  while (!CARS[aiCar].dyr !== !CARS[selected].dyr) aiCar = (aiCar + 1) % CARS.length;
  while (aiCar === selected || aiCar === oldAi) aiCar = (aiCar + 1) % CARS.length;
  ai.x = TRACK[0].x;
  ai.y = TRACK[0].y;
  ai.wp = 1;
  heldDir = null;
  lastDir = { x: 0, y: -1 };
  stuntType = null;
  stuntT = 0;
  stuntCd = 0;
  for (var i = 0; i < obstacles.length; i++) obstacles[i].cool = 0;
  countdown = 3.0;
  lastCountNum = 4;
  goT = 0;
  atGoal = false;
  phase = "countdown";
  sfx("klik");
}

// ============================================================
//  Opdatering
// ============================================================
function update(dt) {
  time += dt;

  if (phase === "countdown") {
    countdown -= dt;
    var n = Math.ceil(countdown);
    if (n !== lastCountNum) {
      lastCountNum = n;
      if (n > 0) sfx("klik");
    }
    if (countdown <= 0) {
      phase = "loeb";
      goT = 0.8;
      sfx("mont");
    }
    return;
  }

  if (phase !== "loeb") return;

  if (goT > 0) goT -= dt;

  var car = CARS[selected];
  var boosting = stuntType === "nitro" && stuntT > 0;
  var top = car.speed * (boosting ? 1.6 : 1);
  var acc = car.accel * (boosting ? 1.8 : 1);

  if (heldDir) lastDir = heldDir;
  var dir = heldDir || lastDir;

  var onRoad = distToTrack(hero.x, hero.y) <= ROAD_W / 2;
  var cap = onRoad ? top : top * 0.4;

  if (atGoal) {
    hero.speed = 0;
  } else if (heldDir) {
    hero.speed = Math.min(cap, hero.speed + acc * dt);
  } else {
    hero.speed = Math.max(0, hero.speed - 420 * dt);
  }

  if (dir && hero.speed > 0) {
    hero.x += dir.x * hero.speed * dt;
    hero.y += dir.y * hero.speed * dt;
  }
  if (hero.x < 24) hero.x = 24;
  if (hero.x > W - 24) hero.x = W - 24;
  if (hero.y < 24) hero.y = 24;
  if (hero.y > H - 24) hero.y = H - 24;

  if (stuntT > 0) {
    stuntT -= dt;
    if (stuntT <= 0) stuntType = null;
  }
  if (stuntCd > 0) stuntCd -= dt;

  // Tjekpunkter / mål
  if (hero.wp < TRACK.length) {
    var tgt = TRACK[hero.wp];
    if (distance(hero.x, hero.y, tgt.x, tgt.y) < HIT_R) {
      hero.wp++;
      if (hero.wp < TRACK.length) sfx("klik");
    }
  }
  if (hero.wp >= TRACK.length && !atGoal) {
    atGoal = true;
    heldDir = null;
    sfx("mont");
  }

  // Forhindringer (ikke under hop)
  if (stuntType !== "hop") {
    for (var i = 0; i < obstacles.length; i++) {
      var o = obstacles[i];
      if (o.cool > 0) { o.cool -= dt; continue; }
      if (distance(hero.x, hero.y, o.x, o.y) < o.r + 22) {
        hero.speed *= 0.35;
        o.cool = 1.2;
        sfx("bump");
      }
    }
  }

  // AI følger vejen
  if (ai.wp < TRACK.length) {
    var at = TRACK[ai.wp];
    var ax = at.x - ai.x, ay = at.y - ai.y;
    var ad = Math.sqrt(ax * ax + ay * ay);
    var aiSpeed = 168 + level * 5;
    var progDiff = hero.wp - ai.wp;
    if (progDiff > 1) aiSpeed += 12;
    else if (progDiff < -1) aiSpeed -= 10;
    if (ad < HIT_R) {
      ai.wp++;
      if (ai.wp >= TRACK.length) { finishRace(false); return; }
    } else {
      ai.x += (ax / ad) * aiSpeed * dt;
      ai.y += (ay / ad) * aiSpeed * dt;
    }
  }
}

function finishRace(win) {
  resultWin = win;
  phase = "resultat";
  if (win) { won[level] = true; save("vundet", won); }
  heldDir = null;
  sfx(win ? "sejr" : "tab");
}

function triggerStunt() {
  if (phase !== "loeb") return;
  if (stuntCd > 0) return;
  var car = CARS[selected];
  if (car.stunt === "hop") {
    stuntType = "hop";
    stuntT = 0.8;
    stuntCd = 2.5;
    hero.speed = Math.min(car.speed * 1.25, hero.speed + 70);
    sfx("hop");
  } else {
    stuntType = "nitro";
    stuntT = 1.6;
    stuntCd = 4;
    sfx("mont");
  }
}

// ============================================================
//  Tegning
// ============================================================
function draw() {
  if (phase === "garage") { drawGarage(); return; }
  if (phase === "soeg") { drawSoeg(); return; }
  if (phase === "baner") { drawBaner(); return; }
  drawRace();
  if (phase === "resultat") drawResult();
}

// ---- Garage ----
function drawGarage() {
  clear(theme.grass);

  text(showDyr ? "🐎 Vælg dit dyr" : "🏁 Vælg dit køretøj", W / 2, 40, 44, theme.text);

  // Søgebar
  rrect(250, 68, W - 310, 56, 16, theme.panel);
  emoji("🔍", 282, 96, 34);
  if (query) {
    textL(query, 314, 96, 34, theme.text);
    emoji("✖️", W - 92, 96, 30);
  } else {
    textL("Søg efter køretøj eller dyr…", 314, 96, 30, theme.dim);
  }

  // Gitter
  var list = filtered();
  var cols = 7;
  var cellW = 138, cellH = 126;
  var gridX0 = (W - cols * cellW) / 2;
  var gridY0 = 148;
  for (var i = 0; i < list.length; i++) {
    var idx = list[i];
    var col = i % cols, row = Math.floor(i / cols);
    var cx = gridX0 + col * cellW + cellW / 2;
    var cy = gridY0 + row * cellH + cellH / 2;
    var isSel = idx === selected;
    if (isSel) rrect(cx - cellW / 2 + 6, cy - cellH / 2 + 6, cellW - 12, cellH - 12, 14, theme.accent);
    emoji(CARS[idx].e, cx, cy - 16, 62);
    text(CARS[idx].n, cx, cy + 40, 22, isSel ? theme.dark : theme.text);
  }

  // Beskrivelse
  var car = CARS[selected];
  rrect(120, 560, W - 240, 76, 16, theme.panel);
  emoji(car.e, 172, 598, 52);
  textL(car.n, 224, 584, 30, theme.accent);
  textL(car.d, 224, 616, 24, theme.dim);

  // Kør-knap
  rrect(W / 2 - 160, 660, 320, 76, 20, theme.button);
  text("🏁 Kør!", W / 2, 698, 40, "#ffffff");

  rrect(60, 660, 250, 76, 20, showDyr ? theme.panel : theme.accent);
  text("🚗 Køretøjer", 185, 698, 30, showDyr ? "#ffffff" : theme.dark);
  rrect(W - 310, 660, 250, 76, 20, showDyr ? theme.accent : theme.panel);
  text("🐎 Dyr", W - 185, 698, 30, showDyr ? theme.dark : "#ffffff");

  text("Tryk for at vælge · 🔍 for at søge", W / 2, 752, 20, "#3c5a1e");
}

// ---- Søgeskærm ----
function drawSoeg() {
  clear(theme.grass);

  text("🔍 Søg", W / 2, 40, 42, theme.text);

  rrect(250, 70, W - 310, 58, 16, theme.panel);
  emoji("🔍", 282, 99, 34);
  var cursor = (Math.floor(time * 2) % 2 === 0) ? "|" : "";
  textL(query + cursor, 314, 99, 36, theme.text);

  var list = filtered();
  text(list.length + " fundet", W / 2, 156, 26, theme.dim);

  for (var r = 0; r < KB.length; r++) {
    var row = KB[r];
    var totalW = row.length * KB_KEY + (row.length - 1) * KB_GAP;
    var x0 = (W - totalW) / 2;
    for (var c = 0; c < row.length; c++) {
      var kx = x0 + c * (KB_KEY + KB_GAP);
      var ky = KB_ROW_Y[r];
      var isDel = row[c] === "⌫";
      rrect(kx, ky - KB_KEY / 2, KB_KEY, KB_KEY, 12, isDel ? theme.ai : theme.panel);
      text(row[c], kx + KB_KEY / 2, ky, isDel ? 34 : 32, "#ffffff");
    }
  }

  rrect(W / 2 - 170, 470, 340, 78, 20, theme.button);
  text("✔ Færdig", W / 2, 509, 38, "#ffffff");

  text("Søg på dansk — tryk på bogstaverne", W / 2, 600, 22, "#3c5a1e");
}

// ---- Banevælger ----
var LV = { cols: 4, w: 200, h: 140, gap: 20, x0: 82, y0: 100 };
function levelRect(i) {
  var c = i % LV.cols, r = Math.floor(i / LV.cols);
  return { x: LV.x0 + c * (LV.w + LV.gap), y: LV.y0 + r * (LV.h + LV.gap) };
}
function drawBaner() {
  clear(theme.grass);
  text("🗺️ Vælg bane", W / 2, 44, 44, theme.text);
  for (var i = 0; i < LEVELS; i++) {
    var n = i + 1, wd = WORLDS[i % WORLDS.length], rc = levelRect(i);
    if (n === level) rrect(rc.x - 6, rc.y - 6, LV.w + 12, LV.h + 12, 22, theme.accent);
    rrect(rc.x, rc.y, LV.w, LV.h, 18, wd.bg);
    emoji(wd.e, rc.x + 50, rc.y + 50, 54);
    text(n + "", rc.x + 140, rc.y + 50, 52, theme.dark);
    text(wd.n + " · " + SHAPES[i % SHAPES.length], rc.x + LV.w / 2, rc.y + 112, 22, theme.dark);
    if (won[n]) emoji("⭐", rc.x + LV.w - 18, rc.y + 18, 30);
  }
  text("Jo højere tal, jo sværere 💪", W / 2, 600, 24, "#2d4a14");
  rrect(W / 2 - 160, 650, 320, 76, 20, theme.panel);
  text("⬅️ Garage", W / 2, 688, 34, "#ffffff");
}

// ---- Løb ----
function drawRace() {
  clear(world.bg);

  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.strokeStyle = world.edge;
  ctx.lineWidth = ROAD_W + 14;
  strokeTrack();
  ctx.strokeStyle = world.road;
  ctx.lineWidth = ROAD_W;
  strokeTrack();

  drawFinish(TRACK[TRACK.length - 1]);
  text("START", TRACK[0].x, TRACK[0].y - 52, 24, "#ffffff");

  for (var i = 0; i < obstacles.length; i++) {
    emoji(obstacles[i].e, obstacles[i].x, obstacles[i].y, 46);
  }

  drawVehicle(ai.x, ai.y, CARS[aiCar].e, theme.ai, false);
  var hopLift = stuntType === "hop" ? 16 : 0;
  drawVehicle(hero.x, hero.y - hopLift, CARS[selected].e, theme.player, true);

  drawHud();
}

function strokeTrack() {
  ctx.beginPath();
  ctx.moveTo(TRACK[0].x, TRACK[0].y);
  for (var i = 1; i < TRACK.length; i++) ctx.lineTo(TRACK[i].x, TRACK[i].y);
  ctx.stroke();
}

function drawFinish(p) {
  var sq = 15;
  var cols = Math.round(ROAD_W / sq);
  var x0 = p.x - ROAD_W / 2;
  for (var i = 0; i < cols; i++) {
    for (var j = 0; j < 2; j++) {
      ctx.fillStyle = ((i + j) % 2 === 0) ? "#ffffff" : theme.dark;
      ctx.fillRect(x0 + i * sq, p.y - sq + j * sq, sq, sq);
    }
  }
  text("MÅL", p.x, p.y + 34, 24, "#ffffff");
}

function drawVehicle(x, y, em, ringColor, isPlayer) {
  // skygge
  ctx.fillStyle = "rgba(0,0,0,0.25)";
  ctx.beginPath();
  ctx.arc(x, y + 26, 22, 0, Math.PI * 2);
  ctx.fill();
  // ring
  ctx.strokeStyle = ringColor;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(x, y, 34, 0, Math.PI * 2);
  ctx.stroke();
  emoji(em, x, y, 56);
  if (isPlayer) {
    ctx.fillStyle = theme.player;
    ctx.beginPath();
    ctx.arc(x, y - 48, 8, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawHud() {
  var showControls = (phase === "loeb" || phase === "countdown");

  // Progress-bar
  var barX = 250, barY = 34, barW = 520, barH = 18;
  rrect(barX, barY, barW, barH, 9, theme.panel);
  var total = TRACK.length - 1;
  var pProg = Math.min(1, Math.max(0, (hero.wp - 1) / total));
  var aProg = Math.min(1, Math.max(0, (ai.wp - 1) / total));
  ctx.fillStyle = theme.player;
  ctx.beginPath();
  ctx.arc(barX + barW * pProg, barY + barH / 2, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = theme.ai;
  ctx.beginPath();
  ctx.arc(barX + barW * aProg, barY + barH / 2, 11, 0, Math.PI * 2);
  ctx.fill();
  emoji("🏁", barX + barW + 26, barY + barH / 2, 30);

  if (!showControls) return;

  // Garage-knap (top hoejre)
  rrect(W - 108, 16, 84, 64, 14, theme.panel);
  emoji("🔧", W - 66, 48, 40);

  drawPad();

  // Fart
  text(Math.round(hero.speed / 2) + "", PAD.cx, PAD.cy - 8, 34, theme.text);
  text("km/t", PAD.cx, PAD.cy + 22, 18, theme.dim);

  drawStuntButton();

  if (atGoal) {
    var pulse = 1 + Math.sin(time * 6) * 0.04;
    var bw = WIN_BTN.w * pulse, bh = WIN_BTN.h * pulse;
    rrect(WIN_BTN.x - bw / 2, WIN_BTN.y - bh / 2, bw, bh, 26, theme.accent);
    text("🏆 Jeg vandt!", WIN_BTN.x, WIN_BTN.y, 46, theme.dark);
    text("Tryk hurtigt, før AI'en når i mål!", WIN_BTN.x, WIN_BTN.y + 80, 24, theme.text);
  }
  if (goT > 0) text("GÅ!", W / 2, H / 2 - 60, 90, theme.accent);
  if (phase === "countdown") {
    var n = Math.ceil(countdown);
    text(n > 0 ? n + "" : "GÅ!", W / 2, H / 2 - 40, 120, theme.accent);
  }
}

function drawPad() {
  ctx.fillStyle = "rgba(0,0,0,0.30)";
  ctx.beginPath();
  ctx.arc(PAD.cx, PAD.cy, PAD.r + PAD.btn + 8, 0, Math.PI * 2);
  ctx.fill();

  for (var i = 0; i < 8; i++) {
    var b = padButton(i);
    var active = heldDir && heldDir.x === DIRS[i].x && heldDir.y === DIRS[i].y;
    ctx.fillStyle = active ? theme.accent : theme.panel;
    ctx.beginPath();
    ctx.arc(b.x, b.y, PAD.btn, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = active ? theme.dark : "#ffffff";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    drawArrow(b.x, b.y, DIRS[i].x, DIRS[i].y, 16);
  }
}

function drawArrow(x, y, dx, dy, len) {
  var ex = x + dx * len, ey = y + dy * len;
  ctx.beginPath();
  ctx.moveTo(x - dx * len * 0.6, y - dy * len * 0.6);
  ctx.lineTo(ex, ey);
  ctx.stroke();
  var px = -dy, py = dx;
  ctx.beginPath();
  ctx.moveTo(ex, ey);
  ctx.lineTo(ex - dx * 10 + px * 7, ey - dy * 10 + py * 7);
  ctx.moveTo(ex, ey);
  ctx.lineTo(ex - dx * 10 - px * 7, ey - dy * 10 - py * 7);
  ctx.stroke();
}

function drawStuntButton() {
  var car = CARS[selected];
  var bx = W - 120, by = H - 130, r = 56;
  var ready = stuntCd <= 0;
  ctx.fillStyle = ready ? theme.button : "#5a5f78";
  ctx.beginPath();
  ctx.arc(bx, by, r, 0, Math.PI * 2);
  ctx.fill();
  var label = car.stunt === "hop" ? "HOP!" : "NITRO!";
  text(label, bx, by - 6, 24, "#ffffff");
  if (!ready) text(Math.ceil(stuntCd) + "", bx, by + 26, 22, "#ffffff");
}

// ---- Resultat ----
function drawResult() {
  ctx.fillStyle = "rgba(0,0,0,0.55)";
  ctx.fillRect(0, 0, W, H);
  if (resultWin) {
    emoji("🏆", W / 2, 200, 120);
    text("Du vandt!", W / 2, 320, 64, theme.accent);
  } else {
    emoji("💨", W / 2, 200, 120);
    text("AI'en vandt — prøv igen!", W / 2, 320, 48, theme.text);
  }
  rrect(W / 2 - 430, 420, 270, 84, 20, theme.button);
  text("🔁 Kør igen", W / 2 - 295, 462, 32, "#ffffff");
  rrect(W / 2 - 135, 420, 270, 84, 20, theme.player);
  text("➡️ Næste bane", W / 2, 462, 32, "#ffffff");
  rrect(W / 2 + 160, 420, 270, 84, 20, theme.panel);
  text("🔧 Garage", W / 2 + 295, 462, 32, "#ffffff");
}

// ============================================================
//  Input
// ============================================================
function onTap(x, y) {
  if (phase === "garage") garageTap(x, y);
  else if (phase === "soeg") soegTap(x, y);
  else if (phase === "baner") banerTap(x, y);
  else if (phase === "loeb") loebTap(x, y);
  else if (phase === "resultat") resultatTap(x, y);
}

function onDrag(x, y) {
  if (phase === "loeb") loebPress(x, y);
}

function onRelease(x, y) {
  if (phase === "loeb") heldDir = null;
}

function garageTap(x, y) {
  if (x >= 250 && x <= W - 60 && y >= 68 && y <= 124) {
    if (query && x >= W - 130) { query = ""; sfx("klik"); return; }
    phase = "soeg";
    return;
  }
  var list = filtered();
  var cols = 7, cellW = 138, cellH = 126;
  var gridX0 = (W - cols * cellW) / 2, gridY0 = 148;
  for (var i = 0; i < list.length; i++) {
    var col = i % cols, row = Math.floor(i / cols);
    var cx = gridX0 + col * cellW + cellW / 2;
    var cy = gridY0 + row * cellH + cellH / 2;
    if (x >= cx - cellW / 2 && x <= cx + cellW / 2 && y >= cy - cellH / 2 && y <= cy + cellH / 2) {
      selected = list[i];
      save("valgt", selected);
      sfx("pop");
      return;
    }
  }
  if (y >= 660 && y <= 736) {
    if (x >= W / 2 - 160 && x <= W / 2 + 160) { phase = "baner"; sfx("klik"); return; }
    if (x >= 60 && x <= 310 && showDyr) { showDyr = false; query = ""; sfx("pop"); return; }
    if (x >= W - 310 && x <= W - 60 && !showDyr) { showDyr = true; query = ""; sfx("pop"); return; }
  }
}

function banerTap(x, y) {
  for (var i = 0; i < LEVELS; i++) {
    var rc = levelRect(i);
    if (x >= rc.x && x <= rc.x + LV.w && y >= rc.y && y <= rc.y + LV.h) {
      buildLevel(i + 1);
      save("bane", level);
      startRace();
      return;
    }
  }
  if (x >= W / 2 - 160 && x <= W / 2 + 160 && y >= 650 && y <= 726) phase = "garage";
}

function soegTap(x, y) {
  for (var r = 0; r < KB.length; r++) {
    var row = KB[r];
    var totalW = row.length * KB_KEY + (row.length - 1) * KB_GAP;
    var x0 = (W - totalW) / 2;
    for (var c = 0; c < row.length; c++) {
      var kx = x0 + c * (KB_KEY + KB_GAP);
      var ky = KB_ROW_Y[r];
      if (x >= kx && x <= kx + KB_KEY && y >= ky - KB_KEY / 2 && y <= ky + KB_KEY / 2) {
        var key = row[c];
        if (key === "⌫") { query = query.slice(0, -1); sfx("klik"); }
        else { query += key; sfx("pop"); }
        return;
      }
    }
  }
  if (x >= W / 2 - 170 && x <= W / 2 + 170 && y >= 470 && y <= 548) {
    phase = "garage";
  }
}

function loebTap(x, y) {
  if (x >= W - 108 && x <= W - 24 && y >= 16 && y <= 80) {
    phase = "garage";
    heldDir = null;
    return;
  }
  if (atGoal && Math.abs(x - WIN_BTN.x) <= WIN_BTN.w / 2 && Math.abs(y - WIN_BTN.y) <= WIN_BTN.h / 2) {
    finishRace(true);
    return;
  }
  var bx = W - 120, by = H - 130;
  if (distance(x, y, bx, by) <= 60) { triggerStunt(); return; }
  loebPress(x, y);
}

function loebPress(x, y) {
  for (var i = 0; i < 8; i++) {
    var b = padButton(i);
    if (distance(x, y, b.x, b.y) <= PAD.btn + 6) {
      heldDir = { x: DIRS[i].x, y: DIRS[i].y };
      return;
    }
  }
}

function resultatTap(x, y) {
  if (y < 420 || y > 504) return;
  if (x >= W / 2 - 430 && x <= W / 2 - 160) { startRace(); return; }
  if (x >= W / 2 - 135 && x <= W / 2 + 135) { buildLevel(level % LEVELS + 1); save("bane", level); startRace(); return; }
  if (x >= W / 2 + 160 && x <= W / 2 + 430) { phase = "garage"; }
}