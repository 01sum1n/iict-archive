// WHAT'S IN MY BAG
const W = 960, H = 540;
const PACK_X = 480, PACK_Y = 215, PACK_SCALE = 1.65;
const MACHINE_X = 430, MACHINE_Y = 150, MACHINE_W = 370, MACHINE_H = 280;
const C = {
  paper: "#fff7f3", blush: "#f8dce5", pink: "#f28db4", hot: "#d82f73",
  magenta: "#ad245e", cream: "#fff1dc", blue: "#91c9e7", paleBlue: "#d8edf5",
  blueInk: "#4f7898", lavender: "#b69bd4", plum: "#5a3049", ink: "#3e2639",
  shadow: "#8c5470", white: "#ffffff", xPink: "#f0a5c8", xPurple: "#9c71c7",
  xDark: "#392543"
};

const bags = [
  {body: C.hot, edge: C.plum, w: 150, h: 105},
  {body: C.pink, edge: C.magenta, w: 115, h: 180},
  {body: C.white, edge: C.plum, w: 160, h: 160}
];


const itemList = [
  ["headphones", "HEADPHONES", 0.95], ["tumbler", "TUMBLER", 0.75],
  ["laptop", "LAPTOP", 0.9], ["ipad", "IPAD", 0.84],
  ["camera", "CAMERA", 0.7], ["lipstick", "LIPSTICK", 0.7],
  ["mouse", "MOUSE", 0.8], ["earbuds", "EARPHONES", 0.7],
  ["sketchbook", "SKETCHBOOK", 0.8], ["clothes", "FOLDED CLOTHES", 0.8],
  ["snack", "SNACK", 0.7], ["comb", "COMB", 0.8],
  ["handcream", "HAND CREAM", 0.7], ["mirror", "MIRROR", 0.75],
  ["wallet", "WALLET", 0.7], ["glasses", "GLASSES", 0.75]
];


const artSize = {
  headphones: [76, 74], tumbler: [40, 84], laptop: [100, 75], ipad: [64, 92],
  camera: [84, 67], lipstick: [34, 86], mouse: [54, 74], earbuds: [78, 57],
  sketchbook: [72, 92], clothes: [88, 66], snack: [70, 90], comb: [90, 44],
  handcream: [44, 98], mirror: [50, 92], wallet: [90, 60], glasses: [100, 38]
};

let screen = 0, selectedBag = 0, pixelFont, canvasElement;
let items = [], userName = "", dragIndex = -1, dragDX = 0, dragDY = 0;
let bagX = -180, beltOffset = 0, rollerAngle = 0;
let scannerReady = false, xrayMode = false, flashFrames = 0;

function preload() {
  pixelFont = loadFont("assets/Mona10-Bold.ttf");
}

function setup() {
  canvasElement = createCanvas(W, H).elt;
  canvasElement.tabIndex = 0;
  pixelDensity(2);
  noSmooth();
  if (pixelFont) textFont(pixelFont);
  window.addEventListener("keydown", handleNameKey, true);
  resetAll();
}

function handleNameKey(event) {
  if (screen !== 1 || event.isComposing || event.keyCode === 229) return;
  if (event.key === "Enter") finishName();
  else if (event.key === "Backspace") userName = userName.slice(0, -1);
  else if (/^[A-Za-z]$/.test(event.key) && userName.length < 16) userName += event.key;
  else if (event.key === " " && userName.length < 16) userName += " ";
  else return;
  event.preventDefault();
  event.stopImmediatePropagation();
}

function draw() {
  if (screen === 0) drawStart();
  else if (screen === 1) drawName();
  else if (screen === 2) drawBags();
  else if (screen === 3) drawItems();
  else if (screen === 4) drawPacking();
  else if (screen === 5) drawSecurity();
  else drawResult();

  if (flashFrames > 0) {
    noStroke(); fill(255, 255, 255, 190); rect(0, 0, W, H);
    if (--flashFrames === 0) screen = 6;
  }
}

function resetAll() {
  screen = 0; selectedBag = 0; userName = ""; dragIndex = -1;
  bagX = -180; beltOffset = 0; rollerAngle = 0;
  scannerReady = false; xrayMode = false; flashFrames = 0;
  items = itemList.map((d, i) => ({
    id: i, kind: d[0], name: d[1], iconScale: d[2],
    w: artSize[d[0]][0] * d[2], h: artSize[d[0]][1] * d[2],
    x: 0, y: 0, homeX: 0, homeY: 0, selected: false, placed: false
  }));
}

function drawStart() {
  backdrop(); panel(105, 80, 750, 380, C.blush, C.hot, 5);
  textAlign(CENTER, CENTER); textStyle(BOLD); fill(C.plum);
  textSize(42); text("WHAT'S IN MY BAG?", W / 2, 205);
  fill(C.magenta); textSize(20); text("X-RAY SECURITY CHECK", W / 2, 260);
  button("START", 480, 346, 210, 62, true); textStyle(NORMAL);
}

function drawName() {
  backdrop(); panel(180, 110, 600, 300, C.blush, C.hot, 5);
  textAlign(CENTER, CENTER); textStyle(BOLD); fill(C.plum); textSize(30);
  text("ENTER YOUR NAME", 480, 170);
  noStroke(); fill(C.paper); rect(265, 235, 430, 62);
  noFill(); stroke(C.blueInk); strokeWeight(4); rect(265, 235, 430, 62);
  noStroke(); fill(C.blueInk); textSize(22); text(userName + "_", 480, 267);
  button("ENTER", 480, 355, 180, 52, true); textStyle(NORMAL);
}

function drawBags() {
  backdrop(); title("CHOOSE A CASE");
  for (let i = 0; i < bags.length; i++) {
    const x = 205 + i * 275;
    const over = hit(mouseX, mouseY, x - 125, 145, 250, 250);
    if (selectedBag === i || over) {
      noFill(); stroke(selectedBag === i ? C.hot : C.blue); strokeWeight(4);
      rect(x - 126, 144, 252, 252);
    }
    drawBag(x, 295, i, 1, false);
  }
  button("CONTINUE", 805, 474, 180, 48, true);
}

function itemCard(i) {
  return {x: 120 + (i % 4) * 240, y: 150 + floor(i / 4) * 90, w: 210, h: 82};
}

function drawItems() {
  backdrop(); title("CHOOSE YOUR ITEMS");
  for (let i = 0; i < items.length; i++) {
    const a = items[i], r = itemCard(i);
    const over = hit(mouseX, mouseY, r.x - r.w / 2, r.y - r.h / 2, r.w, r.h);
    const inside = a.selected ? C.blush : over ? C.pink : C.cream;
    const edge = a.selected ? C.hot : over ? C.magenta : "#d2bb9c";
    panel(r.x - r.w / 2, r.y - r.h / 2, r.w, r.h, inside, edge, 3);
    const s = min(1, 62 / max(a.w, a.h));
    drawItem(a, r.x, r.y - 7, s, false, false);
    noStroke(); fill(C.plum); textAlign(CENTER, CENTER); textStyle(BOLD); textSize(9);
    text(a.name, r.x, r.y + 29); textStyle(NORMAL);
  }
  button("PACK", 830, 65, 170, 46, selectedTotal() > 0);
}

function drawPacking() {
  backdrop(); title("PACK YOUR CASE");
  panel(48, 100, 150, 46, C.pink, C.hot, 4);
  noStroke(); fill(C.plum); textAlign(CENTER, CENTER); textSize(17);
  text("LEFT " + countUnplaced(), 123, 123);
  drawBag(PACK_X, PACK_Y, selectedBag, PACK_SCALE, false);
  for (const a of items) if (a.selected) drawItem(a, a.x, a.y, 1, false, hoveringItem(a));
  button("DONE", 830, 100, 170, 46, allPlaced());
}

function drawSecurity() {
  backdrop(); title("SECURITY CHECK");
  noStroke(); fill(C.cream); textAlign(LEFT, CENTER); textStyle(NORMAL); textSize(14);
  text("HOVER OVER THE MACHINE TO X-RAY, THEN PRESS SPACEBAR", 48, 88);
  updateBelt(); drawConveyor();
  const bag = bags[selectedBag], y = 365 - bag.h / 2 + 8;
  const over = scannerReady && hit(mouseX, mouseY, MACHINE_X, MACHINE_Y, MACHINE_W, MACHINE_H);
  drawMachine(over);
  drawBag(bagX, y, selectedBag, 1, over);
  if (over) {
    drawPacked(bagX, y, 1, true);
    noFill(); stroke(C.hot); strokeWeight(4);
    rect(MACHINE_X + 12, MACHINE_Y + 12, MACHINE_W - 24, MACHINE_H - 24);
  }
}

function drawResult() {
  backdrop(); title("BAGGAGE PHOTO RECEIPT"); panel(130, 95, 700, 350, C.paper, C.hot, 5);
  noStroke(); fill(C.blush); rect(170, 130, 620, 210);
  const resultScale = min(1.4, 190 / bags[selectedBag].h);
  drawBag(365, 235, selectedBag, resultScale, xrayMode);
  drawPacked(365, 235, resultScale, xrayMode);
  fill(C.plum); textAlign(CENTER, CENTER); textStyle(BOLD); textSize(22);
  text((userName || "TRAVELER").toUpperCase() + "'S BAG", 625, 185);
  textStyle(NORMAL); textSize(16); text("BAGGAGE NO. 001", 625, 220);
  text("DEPARTURE CHECK", 625, 246); text(selectedTotal() + " ITEMS SCANNED", 625, 272);
  stamp(625, 338); button("AGAIN", 805, 474, 180, 48, true);
}

function backdrop() {
  let bg = C.paper, edge = C.blush;
  if (screen === 0 || screen === 6) { bg = C.plum; edge = C.magenta; }
  else if (screen === 5) { bg = "#202638"; edge = C.blueInk; }
  else if (screen === 4) { bg = "#f4e7dc"; edge = C.pink; }
  else bg = "#e5f0f2";
  background(bg); noStroke(); fill(edge); rect(0, 0, W, 16); rect(0, H - 16, W, 16);
  noFill(); stroke(edge); strokeWeight(4); rect(10, 26, W - 20, H - 52);
}

function title(t) {
  noStroke(); fill(screen === 5 || screen === 6 ? C.cream : C.plum);
  textAlign(LEFT, CENTER); textStyle(BOLD); textSize(24); text(t, 48, 65); textStyle(NORMAL);
}

function button(label, x, y, w, h, enabled) {
  const over = hit(mouseX, mouseY, x - w / 2, y - h / 2, w, h);
  noStroke(); fill(enabled ? C.hot : C.shadow); rect(x - w / 2 + 6, y - h / 2 + 6, w, h);
  fill(enabled ? C.pink : C.blush); rect(x - w / 2, y - h / 2, w, h);
  if (over && enabled) { noFill(); stroke(C.cream); strokeWeight(3); rect(x - w / 2 + 3, y - h / 2 + 3, w - 6, h - 6); }
  noStroke(); fill(C.plum); textAlign(CENTER, CENTER); textStyle(BOLD); textSize(16); text(label, x, y); textStyle(NORMAL);
}

function panel(x, y, w, h, insideColor, edgeColor, t) {
  noStroke(); fill(edgeColor); rect(x + t, y, w - 2 * t, h); rect(x, y + t, w, h - 2 * t);
  fill(insideColor); rect(x + 2 * t, y + 2 * t, w - 4 * t, h - 4 * t);
}

function drawBag(x, y, style, size, xray) {
  const b = bags[style], w = b.w, h = b.h, edge = xray ? C.xDark : b.edge;
  push(); translate(x, y); scale(size);
  noStroke(); fill(edge); rect(-w / 2 - 6, -h / 2 + 12, w + 12, h - 24);
  fill(xray ? C.xPink : b.body); rect(-w / 2, -h / 2 + 8, w, h - 16);
  fill(xray ? C.xPurple : C.cream); rect(-w / 2 + 12, -h / 2 + 20, w - 24, 8);
  fill(edge); rect(-w / 2 + 12, h / 2 - 22, w - 24, 10);
  rect(-w / 2 - 10, -h / 2 + 22, 10, h - 44); rect(w / 2, -h / 2 + 22, 10, h - 44);
  fill(xray ? C.xPurple : (style === 0 ? C.magenta : style === 1 ? C.hot : C.lavender));
  if (style === 1) { rect(-w / 2 + 20, -h / 2 + 30, w - 40, 5); rect(-w / 2 + 20, h / 2 - 35, w - 40, 5); }
  else { rect(-w / 2 + 18, -h / 2 + 34, 8, h - 68); rect(w / 2 - 26, -h / 2 + 34, 8, h - 68); }
  fill(edge); rect(-22, -h / 2 - 14, 44, 14); rect(-15, -h / 2 - 28, 30, 14); pop();
}

function itemColor(a, xray) {
  if (xray) return {main: C.xPink, light: "#f9d7e7", shade: C.xPurple, ink: C.xDark};
  const sets = [[C.blue, C.paleBlue, C.cream, C.lavender], [C.paleBlue, C.white, C.hot, C.cream], [C.hot, C.pink, C.blue, C.cream]];
  const s = sets[selectedBag];
  return {main: s[a.id % 4], light: s[(a.id + 1) % 4], shade: a.id % 2 ? C.magenta : C.blueInk, ink: C.ink};
}

function drawItem(a, x, y, size, xray, hover) {
  const c = itemColor(a, xray);
  push(); translate(x, y); scale(a.iconScale * size);
  if (xray) drawingContext.globalAlpha = 0.7;
  icon(a.kind, c); pop();
  if (hover) { noFill(); stroke(C.blue); strokeWeight(3); rect(x - a.w * size / 2, y - a.h * size / 2, a.w * size, a.h * size); }
}


function icon(k, c) {
  noStroke();
  if (k === "headphones") {
    noFill(); stroke(c.ink); strokeWeight(10); arc(0, -2, 66, 72, PI, TWO_PI); noStroke();
    fill(c.main); rect(-38, -4, 18, 40); rect(20, -4, 18, 40); fill(c.light); rect(-34, 3, 7, 24); rect(27, 3, 7, 24);
  } else if (k === "tumbler") {
    fill(c.ink); rect(-20, -34, 40, 68); rect(-15, -45, 30, 11); rect(3, -50, 12, 7);
    fill(c.main); rect(-16, -30, 32, 58); fill(c.light); rect(-10, -24, 6, 35); fill(c.shade); rect(-16, 18, 32, 9);
  } else if (k === "laptop") {
    fill(c.ink); rect(-44, -38, 88, 62); rect(-50, 25, 100, 12); fill(c.main); rect(-39, -33, 78, 49);
    fill(c.light); rect(-32, -26, 64, 35); fill(c.shade); rect(-42, 28, 84, 3); fill(c.ink); rect(-9, 30, 18, 2);
  } else if (k === "ipad") {
    fill(c.ink); rect(-32, -46, 64, 92); fill(c.main); rect(-27, -40, 54, 80); fill(c.light); rect(-21, -33, 42, 66);
    fill(c.shade); rect(-16, -26, 32, 4); fill(c.ink); ellipse(0, 38, 5, 5);
  } else if (k === "camera") {
    fill(c.ink); rect(-42, -27, 84, 58); rect(-24, -36, 34, 10); fill(c.main); rect(-36, -21, 72, 46);
    fill(c.ink); rect(-17, -17, 36, 36); fill(c.light); ellipse(1, 1, 26, 26); fill(c.shade); ellipse(1, 1, 14, 14); fill(c.ink); ellipse(1, 1, 6, 6);
  } else if (k === "lipstick") {
    fill(c.ink); rect(-17, -20, 34, 58); rect(-12, -39, 24, 22); rect(-8, -48, 16, 10);
    fill(c.main); rect(-12, -15, 24, 44); fill(c.light); rect(-7, -11, 5, 31); fill(c.shade); rect(-17, 26, 34, 10);
  } else if (k === "mouse") {
    fill(c.ink); ellipse(0, 1, 54, 74); fill(c.main); ellipse(0, 0, 44, 64); fill(c.light); rect(-3, -28, 6, 23); fill(c.shade); line(0, -27, 0, -5);
  } else if (k === "earbuds") {
    fill(c.ink); rect(-39, -22, 78, 50); rect(-32, -29, 64, 8); fill(c.main); rect(-34, -17, 68, 40);
    fill(c.light); ellipse(-15, -4, 16, 17); ellipse(15, -4, 16, 17); fill(c.ink); rect(-18, 1, 6, 17); rect(12, 1, 6, 17);
  } else if (k === "sketchbook") {
    fill(c.ink); rect(-36, -46, 72, 92); fill(c.shade); rect(-30, -40, 60, 80); fill(c.main); rect(-26, -36, 51, 72);
    fill(c.light); rect(-19, -27, 34, 5); rect(-19, -15, 39, 4); rect(-19, -4, 30, 4); fill(c.ink); rect(-4, -36, 6, 72);
  } else if (k === "clothes") {
    fill(c.ink); rect(-44, -31, 88, 66); fill(c.shade); rect(-38, -26, 76, 55); fill(c.main); rect(-33, -22, 66, 46);
    fill(c.light); rect(-27, -17, 54, 8); rect(-27, -5, 44, 5); rect(10, -5, 17, 5); fill(c.ink); rect(-5, -17, 8, 30);
    fill(c.light); rect(-3, -10, 4, 4); rect(-3, 1, 4, 4); rect(-3, 12, 4, 4);
  } else if (k === "snack") {
    fill(c.ink); rect(-35, -42, 70, 84); rect(-30, -48, 60, 6); fill(c.main); rect(-29, -35, 58, 70);
    fill(c.light); rect(-22, -23, 44, 14); rect(-17, 1, 34, 16); fill(c.shade); rect(-29, 22, 58, 8);
  } else if (k === "comb") {
    fill(c.ink); rect(-45, -20, 90, 25); rect(-38, 5, 7, 15); rect(-24, 5, 7, 19); rect(-10, 5, 7, 15); rect(4, 5, 7, 19); rect(18, 5, 7, 15); rect(32, 5, 7, 19);
    fill(c.main); rect(-39, -15, 78, 15); fill(c.light); rect(-28, -11, 48, 4);
  } else if (k === "handcream") {
    fill(c.ink); rect(-22, -31, 44, 66); rect(-15, -43, 30, 12); rect(-10, -49, 20, 7); fill(c.main); rect(-17, -26, 34, 55);
    fill(c.light); rect(-11, -20, 6, 34); rect(-12, -3, 24, 10); fill(c.shade); rect(-17, 18, 34, 9);
  } else if (k === "mirror") {
    fill(c.ink); rect(-25, -46, 50, 60); rect(-5, 14, 10, 27); rect(-13, 38, 26, 8); fill(c.shade); rect(-20, -41, 40, 50);
    fill(c.main); rect(-16, -37, 32, 42); fill(c.light); rect(-9, -29, 7, 27); rect(-5, -35, 15, 5);
  } else if (k === "wallet") {
    fill(c.ink); rect(-45, -30, 90, 60); fill(c.shade); rect(-39, -25, 78, 50); fill(c.main); rect(-35, -21, 70, 42);
    fill(c.light); rect(-28, -14, 51, 8); fill(c.shade); rect(-35, 9, 70, 10); fill(c.ink); rect(23, -5, 8, 12);
  } else if (k === "glasses") {
    noFill(); stroke(c.ink); strokeWeight(8); rect(-44, -20, 37, 34); rect(7, -20, 37, 34); line(-8, -9, 8, -9); line(-48, -13, -50, -18); line(48, -13, 50, -18);
    noStroke(); fill(c.light); rect(-37, -13, 23, 20); rect(14, -13, 23, 20);
  }
}

function drawPacked(x, y, bagScale, xray) {
  const scale = bagScale / PACK_SCALE;
  for (const a of items) if (a.selected) {
    drawItem(a, x + (a.x - PACK_X) * scale, y + (a.y - PACK_Y) * scale, scale, xray, false);
  }
}

function drawConveyor() {
  noStroke(); fill(C.blush); rect(0, 365, W, 58); fill(C.pink); rect(0, 410, W, 35); fill(C.hot); rect(0, 417, W, 6);
  for (let i = 0; i < 18; i++) { fill(C.cream); rect(18 + (i * 54 + beltOffset) % 930, 376, 22, 6); }
  for (let x = 36; x <= 924; x += 74) {
    fill(C.plum); ellipse(x, 436, 34, 34); noFill(); stroke(C.cream); strokeWeight(4);
    arc(x, 436, 27, 27, rollerAngle, rollerAngle + PI * 0.55); noStroke(); fill(C.hot); rect(x - 3, 433, 6, 6);
  }
}

function drawMachine(over) {
  const x = MACHINE_X, y = MACHINE_Y, w = MACHINE_W, h = MACHINE_H;
  drawSiren(x + 28, y - 20, over); noStroke(); fill(C.plum);
  rect(x, y, w, 12); rect(x, y + h - 12, w, 12); rect(x, y, 12, h); rect(x + w - 12, y, 12, h);
  fill(255, 255, 255, 48); rect(x + 12, y + 12, w - 24, h - 24); fill(C.pink);
  rect(x + 30, y + 25, 7, h - 50); rect(x + w - 37, y + 25, 7, h - 50);
  if (over) { noFill(); stroke(C.cream); strokeWeight(5); rect(x + 12, y + 12, w - 24, h - 24); }
}

function drawSiren(x, y, over) {
  noStroke(); fill(C.plum); rect(x - 20, y + 18, 40, 7); rect(x - 13, y + 10, 26, 8);
  fill(over ? C.hot : C.pink); rect(x - 10, y - 1, 20, 12); rect(x - 6, y - 8, 12, 7);
  if (over) { fill(C.cream); rect(x - 4, y + 2, 8, 5); }
}

function stamp(x, y) {
  push(); translate(x, y); rotate(-0.08); noFill(); stroke(C.hot); strokeWeight(6);
  ellipse(0, 0, 142, 82); ellipse(0, 0, 126, 66); line(-73, -13, 73, -13); line(-73, 20, 73, 20);
  noStroke(); fill(C.hot); textAlign(CENTER, CENTER); textStyle(BOLD); textSize(21); text("X-RAY CLEARED", 0, 4); textStyle(NORMAL); pop();
}

function updateBelt() {
  if (scannerReady) return;
  const speed = 2.2;
  beltOffset = (beltOffset + speed) % 54; rollerAngle += speed / 17; bagX += speed;
  const stopX = MACHINE_X + MACHINE_W / 2;
  if (bagX >= stopX) { bagX = stopX; scannerReady = true; }
}

function placeHomes() {
  let n = 0;
  for (const a of items) if (a.selected) {
    a.homeX = 115 + (n % 8) * 104; a.homeY = 410 + floor(n / 8) * 75;
    if (!a.placed) { a.x = a.homeX; a.y = a.homeY; }
    n++;
  }
}

function selectedTotal() { return items.filter(a => a.selected).length; }
function countUnplaced() { return items.filter(a => a.selected && !a.placed).length; }
function allPlaced() { return selectedTotal() > 0 && countUnplaced() === 0; }
function hoveringItem(a) { return hit(mouseX, mouseY, a.x - a.w / 2, a.y - a.h / 2, a.w, a.h); }
function hit(px, py, x, y, w, h) { return px >= x && px <= x + w && py >= y && py <= y + h; }

function insideBag(a) {
  const b = bags[selectedBag];
  const halfW = (b.w / 2 + 10) * PACK_SCALE;
  const halfH = (b.h / 2 + 4) * PACK_SCALE;
  return abs(a.x - PACK_X) <= halfW && abs(a.y - PACK_Y) <= halfH;
}

function mousePressed() {
  if (screen === 0) {
    if (hit(mouseX, mouseY, 375, 315, 210, 62)) {
      screen = 1;
      userName = "";
      canvasElement.focus({preventScroll: true});
    }
  } else if (screen === 1) {
    if (hit(mouseX, mouseY, 390, 329, 180, 52)) finishName();
  } else if (screen === 2) {
    for (let i = 0; i < bags.length; i++) if (hit(mouseX, mouseY, 80 + i * 275, 145, 250, 250)) selectedBag = i;
    if (hit(mouseX, mouseY, 715, 450, 180, 48)) screen = 3;
  } else if (screen === 3) {
    for (let i = 0; i < items.length; i++) {
      const r = itemCard(i);
      if (hit(mouseX, mouseY, r.x - r.w / 2, r.y - r.h / 2, r.w, r.h)) {
        items[i].selected = !items[i].selected;
        return; 
      }
    }
    if (hit(mouseX, mouseY, 745, 42, 170, 46) && selectedTotal() > 0) { placeHomes(); screen = 4; }
  } else if (screen === 4) {
    for (let i = items.length - 1; i >= 0; i--) {
      const a = items[i];
      if (!a.selected || !hoveringItem(a)) continue;
      if (a.placed) { a.placed = false; a.x = a.homeX; a.y = a.homeY; return; }
      dragIndex = i; dragDX = mouseX - a.x; dragDY = mouseY - a.y; return;
    }
    if (hit(mouseX, mouseY, 745, 77, 170, 46) && allPlaced()) screen = 5;
  } else if (screen === 5 && scannerReady && hit(mouseX, mouseY, MACHINE_X, MACHINE_Y, MACHINE_W, MACHINE_H)) xrayMode = true;
  else if (screen === 6 && hit(mouseX, mouseY, 715, 450, 180, 48)) resetAll();
}

function mouseDragged() {
  if (screen === 4 && dragIndex >= 0) { items[dragIndex].x = mouseX - dragDX; items[dragIndex].y = mouseY - dragDY; }
}

function mouseReleased() {
  if (screen !== 4 || dragIndex < 0) return;
  const a = items[dragIndex];
  a.placed = insideBag(a);
  if (!a.placed) { a.x = a.homeX; a.y = a.homeY; }
  dragIndex = -1;
}

function keyPressed() {
  if (screen !== 1 && (key === "r" || key === "R")) { resetAll(); return false; }
  if (screen === 5 && key === " " && scannerReady) { capture(); return false; }
}

function finishName() {
  userName = userName.trim() || "TRAVELER";
  screen = 2;
}

function capture() {
  if (flashFrames > 0) return;
  xrayMode = scannerReady && hit(mouseX, mouseY, MACHINE_X, MACHINE_Y, MACHINE_W, MACHINE_H);
  flashFrames = 7;
}