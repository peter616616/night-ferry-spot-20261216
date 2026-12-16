// The four harbour scenes, painted procedurally on canvas.
// paintScene(ctx, levelId, side, time): side 0 is the first crossing,
// side 1 is its twin. Both sides run the exact same code with the same
// clock, so every pixel matches except where a painter deliberately
// branches on `twin` — those branches are the differences in levels.js.

import {
  skyGradient, starField, cloud, sea, moonReflection, gull, lampPost,
  crate, barrel, passenger, litWindows, roundRect, flag, buoy, skyline,
  ferryHull, smokePuffs, seededRandom,
} from "./paint-helpers.js";

export function paintScene(ctx, levelId, side, time) {
  const twin = side === 1;
  if (levelId === "departure-pier") paintDeparturePier(ctx, twin, time);
  else if (levelId === "open-water") paintOpenWater(ctx, twin, time);
  else if (levelId === "foggy-channel") paintFoggyChannel(ctx, twin, time);
  else paintArrivalHarbour(ctx, twin, time);
}

/* ------------------------------------------------------------------ */
/* Shared ferry superstructure: cream cabins, warm windows, a funnel.  */
/* ------------------------------------------------------------------ */
function ferryCabins(ctx, x, deckY, w, opts = {}) {
  const cabinH = opts.cabinH ?? 58;
  ctx.fillStyle = "#f3e9d2";
  roundRect(ctx, x, deckY - cabinH, w, cabinH, 6);
  ctx.fill();
  ctx.fillStyle = "#c8553d";
  ctx.fillRect(x - 4, deckY - cabinH - 7, w + 8, 9);
  const cols = Math.floor((w - 24) / 30);
  litWindows(ctx, x + 14, deckY - cabinH + 14, cols, 1, 30, 30,
    (row, col) => (col * 7 + row * 3 + (opts.seed ?? 0)) % 5 !== 2);
  // upper deckhouse
  const upW = w * 0.62;
  const upX = x + (w - upW) / 2;
  ctx.fillStyle = "#efe0c4";
  roundRect(ctx, upX, deckY - cabinH - 40, upW, 34, 5);
  ctx.fill();
  ctx.fillStyle = "#a8432f";
  ctx.fillRect(upX - 3, deckY - cabinH - 46, upW + 6, 8);
  litWindows(ctx, upX + 12, deckY - cabinH - 32, Math.floor((upW - 20) / 28), 1, 28, 28,
    (row, col) => col % 3 !== 1, "#ffe6ae", "#31566b");
  // railing ticks along the main deck edge
  ctx.strokeStyle = "rgba(40,55,70,0.75)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 8, deckY - 2);
  ctx.lineTo(x + w + 8, deckY - 2);
  for (let rx = x - 8; rx <= x + w + 8; rx += 14) {
    ctx.moveTo(rx, deckY - 2);
    ctx.lineTo(rx, deckY - 13);
  }
  ctx.stroke();
  return { upX, upW, roofY: deckY - cabinH - 46 };
}

function funnel(ctx, x, topY, h, bandColour) {
  ctx.fillStyle = "#31465c";
  ctx.fillRect(x, topY, 26, h);
  ctx.fillStyle = "#1d2c3c";
  ctx.fillRect(x - 2, topY - 5, 30, 8);
  ctx.fillStyle = bandColour;
  ctx.fillRect(x, topY + 16, 26, 15);
  ctx.fillStyle = "rgba(255,255,255,0.18)";
  ctx.fillRect(x + 3, topY, 5, h);
}

function deckPlanks(ctx, y, colour = "#5d4630") {
  ctx.fillStyle = colour;
  ctx.fillRect(0, y, 560, 400 - y);
  ctx.strokeStyle = "rgba(30,20,10,0.5)";
  ctx.lineWidth = 2;
  for (let x = 8; x < 560; x += 46) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 12, 400);
    ctx.stroke();
  }
  ctx.fillStyle = "rgba(255,220,170,0.16)";
  ctx.fillRect(0, y, 560, 4);
}

/* ------------------------------------------------------------------ */
/* 1 · Departure Pier — dusk, loading at Pier 9.                       */
/* ------------------------------------------------------------------ */
function paintDeparturePier(ctx, twin, time) {
  skyGradient(ctx, [[0, "#232f57"], [0.45, "#6d4468"], [0.72, "#d97b5a"], [1, "#e8975f"]]);
  starField(ctx, 11, 42, 130, 0.6);
  // moon: crescent on the first crossing, full on the twin
  ctx.fillStyle = "#ffeec2";
  ctx.beginPath();
  ctx.arc(488, 54, 21, 0, Math.PI * 2);
  ctx.fill();
  if (!twin) {
    ctx.fillStyle = "#2c3560";
    ctx.beginPath();
    ctx.arc(478, 48, 18, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = "rgba(210,180,120,0.5)";
    for (const [cx, cy, cr] of [[480, 47, 4], [496, 62, 3], [490, 42, 2.4]]) {
      ctx.beginPath();
      ctx.arc(cx, cy, cr, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  cloud(ctx, 130, 58, 1.1, "rgba(70,52,92,0.75)");
  cloud(ctx, 330, 92, 0.85, "rgba(96,60,96,0.65)");
  cloud(ctx, 440, 128, 0.7, "rgba(140,80,90,0.55)");
  // gulls, one of which only flies on the first crossing
  gull(ctx, 150, 104, 0.9, "#f2e4d8");
  gull(ctx, 262, 58, 0.75, "#f2e4d8");
  gull(ctx, 392, 76, 0.65, "#e8d8ce");
  if (!twin) gull(ctx, 196, 72, 1.0, "#fff3e2");
  skyline(ctx, 264, "#33304f", 23, "#ffd98a");
  sea(ctx, 264, "#10384c", "#2b6a7c", time, 31);
  moonReflection(ctx, 488, 266, time);
  buoy(ctx, 150, 292, "#c8553d", "#f3e9d2");
  buoy(ctx, 528, 306, "#2e8b74", "#f3e9d2");

  // the ferry, moored right of centre
  smokePuffs(ctx, 352, 128, 3, time);
  funnel(ctx, 339, 140, 54, twin ? "#2e8b74" : "#c8553d");
  ferryCabins(ctx, 288, 282, 212, { seed: 2 });
  ferryHull(ctx, 252, 282, 292, "#22384e", "#e8975f");
  // mast with a pennant
  ctx.strokeStyle = "#22303c";
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(472, 282);
  ctx.lineTo(472, 176);
  ctx.stroke();
  flag(ctx, 472, 178, 30, 13, "#ffd166", 3);
  // gangplank down to the pier
  ctx.strokeStyle = "#7a5a38";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(252, 300);
  ctx.lineTo(196, 350);
  ctx.stroke();

  deckPlanks(ctx, 350);
  // pier sign: the number changes between crossings
  ctx.fillStyle = "#22303c";
  ctx.fillRect(72, 150, 8, 200);
  ctx.fillStyle = "#173a4d";
  roundRect(ctx, 30, 98, 92, 58, 8);
  ctx.fill();
  ctx.strokeStyle = "#ffd166";
  ctx.lineWidth = 2.5;
  roundRect(ctx, 30, 98, 92, 58, 8);
  ctx.stroke();
  ctx.fillStyle = "#ffd166";
  ctx.font = "800 17px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("PIER", 76, 122);
  ctx.font = "800 30px Georgia, serif";
  ctx.fillText(twin ? "8" : "9", 76, 150);
  ctx.textAlign = "left";

  // lamps: the left one is out on the twin crossing
  lampPost(ctx, 46, 352, 122, !twin);
  lampPost(ctx, 524, 352, 122, true);

  // cargo on the boards
  crate(ctx, 92, 314, 48);
  ctx.fillStyle = "#f3e9d2";
  if (!twin) {
    // star stencil
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const rad = i % 2 === 0 ? 11 : 4.6;
      const px = 116 + Math.cos(a) * rad;
      const py = 338 + Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.arc(116, 338, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#9a6a42";
    ctx.beginPath();
    ctx.arc(116, 338, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
  crate(ctx, 150, 330, 34, "#8a5f3a");
  barrel(ctx, 206, 322, 26, 34, "#2e6a7c");
  barrel(ctx, 448, 326, 24, 32, "#7c4a3a");

  // passengers waiting to board; one loses her hat between crossings
  passenger(ctx, 232, 362, "#2e8b74", "#e8b48c", 1.12);
  if (!twin) {
    ctx.fillStyle = "#c8553d";
    ctx.beginPath();
    ctx.ellipse(232, 292, 15, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    roundRect(ctx, 223, 279, 18, 13, 5);
    ctx.fill();
  } else {
    ctx.fillStyle = "#4a3226";
    ctx.beginPath();
    ctx.arc(232, 296, 8.6, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(241, 290, 4.4, 0, Math.PI * 2);
    ctx.fill();
  }
  passenger(ctx, 302, 366, "#7a4a7c", "#c98a5e", 1.05);
  passenger(ctx, 408, 364, "#31566b", "#e8b48c", 1.0);
  // a suitcase at her feet
  ctx.fillStyle = "#a8432f";
  roundRect(ctx, 318, 344, 26, 20, 4);
  ctx.fill();
  ctx.strokeStyle = "#5d2c1e";
  ctx.lineWidth = 2;
  ctx.strokeRect(326, 338, 10, 8);
}

/* ------------------------------------------------------------------ */
/* 2 · Open Water — midnight, string lights and a whale.               */
/* ------------------------------------------------------------------ */
function paintOpenWater(ctx, twin, time) {
  skyGradient(ctx, [[0, "#050f22"], [0.55, "#0d2a4a"], [1, "#14405e"]]);
  starField(ctx, 41, 150, 250, 0.95);
  // a little constellation; the twin gains a star at its heart
  const constellation = [[86, 44], [104, 66], [118, 44], [136, 70], [152, 48]];
  ctx.strokeStyle = "rgba(255,240,200,0.4)";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  constellation.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.stroke();
  for (const [x, y] of constellation) {
    ctx.fillStyle = "#fff3cf";
    ctx.beginPath();
    ctx.arc(x, y, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
  if (twin) {
    ctx.fillStyle = "#ffe9a8";
    ctx.beginPath();
    ctx.arc(118, 64, 3.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,233,168,0.7)";
    ctx.beginPath();
    ctx.moveTo(118, 54);
    ctx.lineTo(118, 74);
    ctx.moveTo(108, 64);
    ctx.lineTo(128, 64);
    ctx.stroke();
  }
  // crescent moon, same both crossings
  ctx.fillStyle = "#ffeec2";
  ctx.beginPath();
  ctx.arc(502, 52, 19, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#081a33";
  ctx.beginPath();
  ctx.arc(493, 46, 16, 0, Math.PI * 2);
  ctx.fill();
  cloud(ctx, 300, 66, 1.0, "rgba(18,42,72,0.8)");
  cloud(ctx, 470, 120, 0.8, "rgba(18,42,72,0.7)");

  sea(ctx, 270, "#062238", "#14506e", time, 53);
  moonReflection(ctx, 502, 272, time);

  // far ship on the horizon; it raises a second sail on the twin
  ctx.fillStyle = "#0d2438";
  ctx.beginPath();
  ctx.moveTo(52, 222);
  ctx.lineTo(118, 222);
  ctx.lineTo(106, 234);
  ctx.lineTo(62, 234);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#d9e4e2";
  ctx.beginPath();
  ctx.moveTo(84, 220);
  ctx.lineTo(84, 176);
  ctx.lineTo(108, 220);
  ctx.closePath();
  ctx.fill();
  if (twin) {
    ctx.fillStyle = "#f0d9b8";
    ctx.beginPath();
    ctx.moveTo(80, 220);
    ctx.lineTo(80, 186);
    ctx.lineTo(60, 220);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = "#0d2438";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(84, 222);
  ctx.lineTo(84, 172);
  ctx.stroke();

  // the ferry under way
  smokePuffs(ctx, 340, 108, twin ? 4 : 3, time);
  funnel(ctx, 327, 120, 58, "#c8553d");
  ferryCabins(ctx, 152, 288, 258, { seed: 5, cabinH: 64 });
  ferryHull(ctx, 112, 288, 340, "#1b3049", "#ffd166");
  // wake
  ctx.strokeStyle = "rgba(220,245,240,0.55)";
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 4; i++) {
    ctx.globalAlpha = 0.5 - i * 0.1;
    ctx.beginPath();
    ctx.moveTo(112 - i * 4, 322 + i * 7);
    ctx.quadraticCurveTo(58, 330 + i * 8, 8, 336 + i * 9);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // stern mast and flag: colours swap on the twin
  ctx.strokeStyle = "#16283c";
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(398, 288);
  ctx.lineTo(398, 112);
  ctx.stroke();
  flag(ctx, 398, 114, 34, 17, twin ? "#2fd4b6" : "#ff7e5f", 3.5);
  flag(ctx, 398, 134, 26, 12, twin ? "#ff7e5f" : "#2fd4b6", 2.5);
  // bow mast
  ctx.beginPath();
  ctx.moveTo(168, 288);
  ctx.lineTo(168, 132);
  ctx.stroke();

  // string lights sagging between the masts; one bulb changes colour
  const bulbColours = ["#ffd166", "#ff9e7d", "#7de8d4", "#ffd166", "#ffb3c8"];
  ctx.strokeStyle = "rgba(10,20,34,0.85)";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(168, 136);
  ctx.quadraticCurveTo(283, 196, 398, 118);
  ctx.stroke();
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    const x = (1 - t) * (1 - t) * 168 + 2 * (1 - t) * t * 283 + t * t * 398;
    const y = (1 - t) * (1 - t) * 136 + 2 * (1 - t) * t * 196 + t * t * 118;
    let colour = bulbColours[i % bulbColours.length];
    if (i === 6) colour = twin ? "#ff4d8d" : "#ffd166";
    const halo = ctx.createRadialGradient(x, y + 6, 1, x, y + 6, 13);
    halo.addColorStop(0, colour);
    halo.addColorStop(1, "rgba(255,220,150,0)");
    ctx.globalAlpha = 0.75;
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(x, y + 6, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.arc(x, y + 6, 3.6, 0, Math.PI * 2);
    ctx.fill();
  }

  // one cabin window: open on the first crossing, curtained on the twin
  ctx.fillStyle = "#ffd98a";
  roundRect(ctx, 255, 231, 15, 17, 3);
  ctx.fill();
  if (twin) {
    ctx.fillStyle = "#7a4a7c";
    ctx.fillRect(255, 231, 7, 17);
    ctx.fillRect(264, 231, 6, 17);
  } else {
    ctx.fillStyle = "rgba(90,60,30,0.8)";
    ctx.beginPath();
    ctx.arc(262, 240, 3.6, 0, Math.PI * 2);
    ctx.fill();
  }

  // life ring on the cabin wall; a stripe goes missing on the twin
  ctx.fillStyle = "#f3e9d2";
  ctx.beginPath();
  ctx.arc(400, 264, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#14405e";
  ctx.beginPath();
  ctx.arc(400, 264, 7.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#c8553d";
  const stripeAngles = twin ? [0.4, 2.5, 4.6] : [0.4, 1.95, 3.5, 5.05];
  for (const a of stripeAngles) {
    ctx.save();
    ctx.translate(400, 264);
    ctx.rotate(a);
    ctx.fillRect(7, -4.5, 8.5, 9);
    ctx.restore();
  }

  // passengers taking the night air
  passenger(ctx, 212, 290, "#31566b", "#e8b48c", 0.92);
  passenger(ctx, 448, 290, "#7a4a7c", "#c98a5e", 0.92);

  // the whale: a tail on the twin crossing, only ripples on the first
  ctx.strokeStyle = "rgba(220,245,240,0.5)";
  ctx.lineWidth = 2;
  for (const r of [16, 27, 39]) {
    ctx.globalAlpha = 0.55 - r * 0.01;
    ctx.beginPath();
    ctx.ellipse(474, 344, r, r * 0.22, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  if (twin) {
    ctx.fillStyle = "#2e7a9c";
    ctx.beginPath();
    ctx.moveTo(466, 344);
    ctx.quadraticCurveTo(464, 316, 448, 300);
    ctx.quadraticCurveTo(468, 304, 474, 318);
    ctx.quadraticCurveTo(480, 304, 500, 300);
    ctx.quadraticCurveTo(484, 316, 482, 344);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "rgba(220,245,240,0.8)";
    for (const [dx, dy] of [[452, 312], [474, 326], [496, 312], [464, 334], [486, 334]]) {
      ctx.beginPath();
      ctx.arc(dx, dy, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

/* ------------------------------------------------------------------ */
/* 3 · Foggy Channel — lighthouse, buoys and rocks.                    */
/* ------------------------------------------------------------------ */
function paintFoggyChannel(ctx, twin, time) {
  skyGradient(ctx, [[0, "#33454e"], [0.55, "#5d7a7c"], [1, "#93a894"]]);
  cloud(ctx, 120, 52, 1.25, "rgba(200,214,208,0.5)");
  cloud(ctx, 350, 40, 1.0, "rgba(200,214,208,0.45)");
  gull(ctx, 210, 86, 0.8, "#e6eee9");
  gull(ctx, 300, 64, 0.65, "#dde8e2");

  // lighthouse on its rock, beam swinging between crossings
  const beamFrom = { x: 470, y: 104 };
  const beamTo = twin ? { x: 560, y: 58 } : { x: 238, y: 168 };
  const beamGrad = ctx.createLinearGradient(beamFrom.x, beamFrom.y, beamTo.x, beamTo.y);
  beamGrad.addColorStop(0, "rgba(255,238,180,0.55)");
  beamGrad.addColorStop(1, "rgba(255,238,180,0)");
  ctx.fillStyle = beamGrad;
  ctx.beginPath();
  ctx.moveTo(beamFrom.x, beamFrom.y);
  ctx.lineTo(beamTo.x, beamTo.y - 34);
  ctx.lineTo(beamTo.x, beamTo.y + 40);
  ctx.closePath();
  ctx.fill();
  // tower with bands, rooted in its rock
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 === 0 ? "#e8e2d2" : "#b04a3a";
    const ty = 128 + i * 34;
    const tw = 34 + i * 3;
    ctx.fillRect(470 - tw / 2, ty, tw, 34);
  }
  ctx.fillStyle = "#22303c";
  ctx.fillRect(452, 118, 36, 10);
  ctx.fillStyle = "#ffd98a";
  roundRect(ctx, 459, 94, 22, 24, 3);
  ctx.fill();
  ctx.fillStyle = "#22303c";
  ctx.beginPath();
  ctx.moveTo(455, 94);
  ctx.lineTo(470, 78);
  ctx.lineTo(485, 94);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#fff3cf";
  ctx.beginPath();
  ctx.arc(470, 106, 6, 0, Math.PI * 2);
  ctx.fill();
  // its rock
  ctx.fillStyle = "#3c4a4c";
  ctx.beginPath();
  ctx.moveTo(414, 400);
  ctx.lineTo(438, 318);
  ctx.lineTo(470, 298);
  ctx.lineTo(508, 316);
  ctx.lineTo(540, 400);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.12)";
  ctx.beginPath();
  ctx.moveTo(438, 318);
  ctx.lineTo(470, 298);
  ctx.lineTo(486, 330);
  ctx.lineTo(458, 348);
  ctx.closePath();
  ctx.fill();

  sea(ctx, 288, "#1d3f42", "#4d7a76", time, 67);

  // little sailboat in the murk; its sail changes colour
  ctx.fillStyle = "#2c3e44";
  ctx.beginPath();
  ctx.moveTo(38, 254);
  ctx.lineTo(102, 254);
  ctx.lineTo(88, 266);
  ctx.lineTo(50, 266);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = twin ? "#e8975f" : "#e8e2d2";
  ctx.beginPath();
  ctx.moveTo(70, 252);
  ctx.lineTo(70, 198);
  ctx.lineTo(96, 252);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(232,226,210,0.85)";
  ctx.beginPath();
  ctx.moveTo(66, 252);
  ctx.lineTo(66, 212);
  ctx.lineTo(46, 252);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#2c3e44";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(70, 256);
  ctx.lineTo(70, 194);
  ctx.stroke();

  // the ferry feeling its way through
  smokePuffs(ctx, 330, 150, 3, time);
  funnel(ctx, 318, 162, 50, "#31566b");
  ferryCabins(ctx, 222, 290, 196, { seed: 8, cabinH: 56 });
  ferryHull(ctx, 192, 290, 258, "#2c4256", "#93a894");
  // mast light: amber first, red on the twin
  ctx.strokeStyle = "#22303c";
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(354, 290);
  ctx.lineTo(354, 152);
  ctx.stroke();
  const mastColour = twin ? "#ff5a4d" : "#ffc65c";
  const mastHalo = ctx.createRadialGradient(354, 148, 1, 354, 148, 17);
  mastHalo.addColorStop(0, mastColour);
  mastHalo.addColorStop(1, "rgba(255,220,150,0)");
  ctx.globalAlpha = 0.8;
  ctx.fillStyle = mastHalo;
  ctx.beginPath();
  ctx.arc(354, 148, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = mastColour;
  ctx.beginPath();
  ctx.arc(354, 148, 4.6, 0, Math.PI * 2);
  ctx.fill();
  // one window lit only on the twin
  ctx.fillStyle = twin ? "#ffd98a" : "#274b5c";
  roundRect(ctx, 316, 235, 13, 15, 3);
  ctx.fill();

  // channel sign on a post; the arrow flips
  ctx.fillStyle = "#22303c";
  ctx.fillRect(144, 232, 8, 84);
  ctx.fillStyle = "#e8e2d2";
  roundRect(ctx, 112, 196, 72, 38, 7);
  ctx.fill();
  ctx.strokeStyle = "#22303c";
  ctx.lineWidth = 2.5;
  roundRect(ctx, 112, 196, 72, 38, 7);
  ctx.stroke();
  ctx.fillStyle = "#b04a3a";
  const dir = twin ? 1 : -1;
  ctx.beginPath();
  ctx.moveTo(148 + dir * 24, 215);
  ctx.lineTo(148 + dir * 4, 203);
  ctx.lineTo(148 + dir * 4, 209);
  ctx.lineTo(148 - dir * 22, 209);
  ctx.lineTo(148 - dir * 22, 221);
  ctx.lineTo(148 + dir * 4, 221);
  ctx.lineTo(148 + dir * 4, 227);
  ctx.closePath();
  ctx.fill();

  // rocks in the channel; a gull keeps watch on the first crossing only
  ctx.fillStyle = "#43555a";
  ctx.beginPath();
  ctx.moveTo(196, 400);
  ctx.lineTo(222, 338);
  ctx.lineTo(254, 322);
  ctx.lineTo(292, 342);
  ctx.lineTo(312, 400);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.14)";
  ctx.beginPath();
  ctx.moveTo(222, 338);
  ctx.lineTo(254, 322);
  ctx.lineTo(272, 344);
  ctx.lineTo(240, 356);
  ctx.closePath();
  ctx.fill();
  if (!twin) {
    ctx.fillStyle = "#eef4f2";
    ctx.beginPath();
    ctx.ellipse(252, 318, 11, 7, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(262, 310, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#e8975f";
    ctx.beginPath();
    ctx.moveTo(266, 310);
    ctx.lineTo(274, 312);
    ctx.lineTo(266, 314);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#b9cdd2";
    ctx.beginPath();
    ctx.ellipse(248, 317, 8, 4.4, -0.3, 0, Math.PI * 2);
    ctx.fill();
  }

  // channel buoys: red loses its band, green loses its lamp
  buoy(ctx, 92, 330, "#c0392b", twin ? null : "#f3e9d2");
  ctx.strokeStyle = "#22303c";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(438, 322);
  ctx.lineTo(438, 306);
  ctx.stroke();
  buoy(ctx, 438, 342, "#1e7a5a", "#f3e9d2");
  if (!twin) {
    const halo = ctx.createRadialGradient(438, 302, 1, 438, 302, 16);
    halo.addColorStop(0, "rgba(140,255,190,0.9)");
    halo.addColorStop(1, "rgba(140,255,190,0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(438, 302, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#8cffc0";
  } else {
    ctx.fillStyle = "#4c5c58";
  }
  ctx.beginPath();
  ctx.arc(438, 302, 4.6, 0, Math.PI * 2);
  ctx.fill();

  // jetty in the foreground with a waiting passenger under an umbrella
  deckPlanks(ctx, 362, "#4c4034");
  passenger(ctx, 216, 372, "#b04a3a", "#e8b48c", 1.08);
  ctx.strokeStyle = "#22303c";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(216, 330);
  ctx.lineTo(216, 288);
  ctx.stroke();
  ctx.fillStyle = twin ? "#2e8b74" : "#e8b13c";
  ctx.beginPath();
  ctx.arc(216, 290, 34, Math.PI, Math.PI * 2);
  ctx.quadraticCurveTo(199, 282, 182, 290);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.35)";
  for (const dx of [-22, 0, 22]) {
    ctx.beginPath();
    ctx.moveTo(216 + dx, 258);
    ctx.quadraticCurveTo(216 + dx * 1.5, 276, 216 + dx * 1.45, 290);
    ctx.lineTo(216 + dx * 1.1, 290);
    ctx.quadraticCurveTo(216 + dx * 1.15, 274, 216 + dx * 0.55, 260);
    ctx.closePath();
    ctx.fill();
  }
  // drifting fog banks over everything low
  for (const [fx, fy, fs] of [[90, 276, 1.5], [330, 300, 1.7], [500, 262, 1.2], [110, 340, 1.1]]) {
    cloud(ctx, fx + Math.sin(time * 0.16 + fx) * 7, fy, fs, "rgba(214,226,220,0.26)");
  }
}

/* ------------------------------------------------------------------ */
/* 4 · Arrival Harbour — first light, market stalls, the harbour cat.  */
/* ------------------------------------------------------------------ */
function paintArrivalHarbour(ctx, twin, time) {
  skyGradient(ctx, [[0, "#3a4a7c"], [0.42, "#b86a7c"], [0.7, "#f0a868"], [1, "#ffd9a0"]]);
  starField(ctx, 83, 26, 90, 0.5);
  // low sun
  const sunHalo = ctx.createRadialGradient(70, 238, 6, 70, 238, 90);
  sunHalo.addColorStop(0, "rgba(255,224,160,0.95)");
  sunHalo.addColorStop(1, "rgba(255,224,160,0)");
  ctx.fillStyle = sunHalo;
  ctx.beginPath();
  ctx.arc(70, 238, 90, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ffe9b8";
  ctx.beginPath();
  ctx.arc(70, 238, 24, 0, Math.PI * 2);
  ctx.fill();
  cloud(ctx, 250, 54, 1.0, "rgba(120,80,110,0.55)");
  cloud(ctx, 470, 40, 0.8, "rgba(120,80,110,0.5)");

  // dawn flock; one bird peels away on the twin
  const flock = [[88, 58], [112, 72], [132, 54], [150, 78], [104, 88]];
  flock.forEach(([x, y], i) => {
    if (twin && i === 1) return;
    gull(ctx, x, y, 0.72, "#3c3454");
  });

  skyline(ctx, 268, "#4c4066", 97, "#ffd98a");
  sea(ctx, 268, "#2c5a6e", "#6a9a9c", time, 101);
  moonReflection(ctx, 70, 270, time);

  // clock tower over the rooftops; it tells a different time
  ctx.fillStyle = "#5d4a6e";
  ctx.fillRect(430, 108, 44, 162);
  ctx.fillStyle = "#3c3454";
  ctx.beginPath();
  ctx.moveTo(424, 108);
  ctx.lineTo(452, 70);
  ctx.lineTo(480, 108);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#f7ecd2";
  ctx.beginPath();
  ctx.arc(452, 132, 19, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#3c3454";
  ctx.lineWidth = 2.4;
  ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    ctx.beginPath();
    ctx.moveTo(452 + Math.cos(a) * 15, 132 + Math.sin(a) * 15);
    ctx.lineTo(452 + Math.cos(a) * 17.5, 132 + Math.sin(a) * 17.5);
    ctx.stroke();
  }
  const hourAngle = twin ? -Math.PI / 2 + 2.4 : -Math.PI / 2 + 0.55;
  const minuteAngle = twin ? -Math.PI / 2 + 5.2 : -Math.PI / 2 + 1.15;
  ctx.lineCap = "round";
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(452, 132);
  ctx.lineTo(452 + Math.cos(hourAngle) * 9.5, 132 + Math.sin(hourAngle) * 9.5);
  ctx.stroke();
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(452, 132);
  ctx.lineTo(452 + Math.cos(minuteAngle) * 14, 132 + Math.sin(minuteAngle) * 14);
  ctx.stroke();
  litWindows(ctx, 442, 168, 1, 3, 20, 30, () => true, "#ffd98a", "#ffd98a");

  // café building with a flower box and a glowing sign
  ctx.fillStyle = "#7c5a62";
  ctx.fillRect(360, 168, 96, 150);
  ctx.fillStyle = "#5d4250";
  ctx.fillRect(354, 158, 108, 12);
  ctx.fillStyle = "#ffe6ae";
  roundRect(ctx, 378, 182, 24, 30, 3);
  ctx.fill();
  roundRect(ctx, 416, 182, 24, 30, 3);
  ctx.fill();
  ctx.fillStyle = "#4c6a4a";
  ctx.fillRect(374, 212, 70, 9);
  const bloom = twin ? "#ff8fb3" : "#ffd166";
  const rand = seededRandom(113);
  for (let i = 0; i < 13; i++) {
    ctx.fillStyle = i % 3 === 0 ? "#e86a8a" : bloom;
    ctx.beginPath();
    ctx.arc(378 + rand() * 62, 208 + rand() * 7, 3.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#2c2438";
  roundRect(ctx, 368, 234, 80, 30, 6);
  ctx.fill();
  ctx.font = "800 19px Georgia, serif";
  ctx.textAlign = "center";
  const cafeWord = "CAFÉ";
  for (let i = 0; i < cafeWord.length; i++) {
    const dim = twin && i === 3;
    ctx.fillStyle = dim ? "#6a5a6e" : "#ffd98a";
    ctx.fillText(cafeWord[i], 388 + i * 15, 256);
  }
  ctx.textAlign = "left";
  ctx.fillStyle = "#3c2c3c";
  ctx.fillRect(392, 276, 34, 42);

  // the ferry home, bunting strung to the quay
  smokePuffs(ctx, 224, 140, 2, time);
  funnel(ctx, 212, 152, 50, "#c8553d");
  ferryCabins(ctx, 150, 292, 196, { seed: 12, cabinH: 56 });
  ferryHull(ctx, 122, 292, 252, "#2c4256", "#f0a868");
  ctx.strokeStyle = "#22303c";
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(258, 292);
  ctx.lineTo(258, 136);
  ctx.stroke();
  flag(ctx, 258, 138, 30, 14, twin ? "#ffd166" : "#2fd4b6", 3);

  // bunting from the market stall to the ferry mast; one flag recolours
  ctx.strokeStyle = "rgba(44,36,56,0.8)";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(96, 96);
  ctx.quadraticCurveTo(186, 148, 258, 140);
  ctx.stroke();
  const buntingColours = ["#ff7e5f", "#ffd166", "#2fd4b6", "#ff8fb3", "#7db8e8"];
  for (let i = 0; i < 11; i++) {
    const t = (i + 0.5) / 11;
    const x = (1 - t) * (1 - t) * 96 + 2 * (1 - t) * t * 186 + t * t * 258;
    const y = (1 - t) * (1 - t) * 96 + 2 * (1 - t) * t * 148 + t * t * 140;
    let colour = buntingColours[i % buntingColours.length];
    if (i === 5) colour = twin ? "#7db8e8" : "#ff4d6d";
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.moveTo(x - 8, y);
    ctx.lineTo(x + 8, y + 1);
    ctx.lineTo(x, y + 17);
    ctx.closePath();
    ctx.fill();
  }

  // quay and market stall; the awning restripes itself
  deckPlanks(ctx, 352, "#6a5138");
  ctx.fillStyle = "#5d4630";
  ctx.fillRect(58, 262, 7, 92);
  ctx.fillRect(164, 262, 7, 92);
  ctx.fillStyle = "#8a6a4a";
  ctx.fillRect(54, 318, 122, 10);
  for (let i = 0; i < 7; i++) {
    ctx.fillStyle = i % 2 === 0 ? (twin ? "#2e8b74" : "#c8553d") : "#f3e9d2";
    ctx.beginPath();
    ctx.moveTo(48 + i * 19, 266);
    ctx.lineTo(67 + i * 19, 266);
    ctx.lineTo(62 + i * 19, 240);
    ctx.lineTo(54 + i * 19, 240);
    ctx.closePath();
    ctx.fill();
  }
  // produce crates under the awning
  const produce = ["#e8975f", "#b04a3a", "#7a9a4a", "#e8b13c"];
  for (let i = 0; i < 4; i++) {
    crate(ctx, 60 + i * 29, 296, 25, "#8a5f3a");
    ctx.fillStyle = produce[i];
    for (let j = 0; j < 4; j++) {
      ctx.beginPath();
      ctx.arc(67 + i * 29 + (j % 2) * 11, 294 + Math.floor(j / 2) * 5, 5.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // the harbour cat on its crate; only the tail's story changes
  crate(ctx, 84, 330, 48, "#7c5a38");
  ctx.fillStyle = "#2c2c38";
  ctx.beginPath();
  ctx.ellipse(108, 322, 13, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(108, 306, 8.5, 0, Math.PI * 2);
  ctx.fill();
  for (const dx of [-6, 6]) {
    ctx.beginPath();
    ctx.moveTo(108 + dx - 3.4, 301);
    ctx.lineTo(108 + dx, 292);
    ctx.lineTo(108 + dx + 3.4, 301);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = "#ffd166";
  ctx.beginPath();
  ctx.arc(105, 306, 1.5, 0, Math.PI * 2);
  ctx.arc(111, 306, 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#2c2c38";
  ctx.lineWidth = 4.4;
  ctx.lineCap = "round";
  ctx.beginPath();
  if (!twin) {
    ctx.moveTo(119, 326);
    ctx.quadraticCurveTo(134, 322, 132, 300);
  } else {
    ctx.moveTo(119, 326);
    ctx.quadraticCurveTo(136, 332, 128, 342);
    ctx.quadraticCurveTo(120, 348, 112, 344);
  }
  ctx.stroke();

  // lamps: the right-hand one is still asleep on the twin
  lampPost(ctx, 44, 356, 116, true);
  lampPost(ctx, 512, 356, 124, !twin);

  // last crate, labelled for somewhere; the destination changes
  crate(ctx, 442, 318, 52, "#9a6a42");
  ctx.fillStyle = "#f7ecd2";
  ctx.fillRect(452, 334, 32, 17);
  ctx.fillStyle = "#5d4630";
  ctx.font = "800 9.5px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText(twin ? "SOUTH" : "NORTH", 468, 346);
  ctx.textAlign = "left";
  barrel(ctx, 420, 330, 24, 30, "#2e6a7c");

  // early risers on the quay
  passenger(ctx, 252, 368, "#31566b", "#e8b48c", 1.05);
  passenger(ctx, 330, 370, "#b04a3a", "#c98a5e", 1.0);
  gull(ctx, 500, 70, 0.8, "#f2e4d8");
  gull(ctx, 356, 96, 0.65, "#e8d8ce");
}
