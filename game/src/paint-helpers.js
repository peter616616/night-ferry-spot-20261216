// Small canvas brushes shared by every crossing scene.
// All painting is procedural: no images, no fonts to load, nothing fetched.
// A seeded generator keeps the two panels pixel-identical wherever the
// scene is not deliberately different, so the only mismatches are the game.

export function seededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function skyGradient(ctx, stops, height = 400) {
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  for (const [at, colour] of stops) grad.addColorStop(at, colour);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 560, height);
}

export function starField(ctx, seed, count, maxY, alpha = 0.85) {
  const rand = seededRandom(seed);
  for (let i = 0; i < count; i++) {
    const x = rand() * 560;
    const y = rand() * maxY;
    const r = 0.7 + rand() * 1.5;
    ctx.globalAlpha = alpha * (0.35 + rand() * 0.65);
    ctx.fillStyle = "#fff7dd";
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function cloud(ctx, x, y, scale, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(x, y, 42 * scale, 13 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(x - 28 * scale, y + 4 * scale, 28 * scale, 10 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 30 * scale, y + 5 * scale, 30 * scale, 10 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function sea(ctx, topY, deep, crest, time, seed = 7) {
  const grad = ctx.createLinearGradient(0, topY, 0, 400);
  grad.addColorStop(0, crest);
  grad.addColorStop(1, deep);
  ctx.fillStyle = grad;
  ctx.fillRect(0, topY, 560, 400 - topY);
  const rand = seededRandom(seed);
  ctx.strokeStyle = "rgba(220,245,240,0.35)";
  ctx.lineWidth = 1.6;
  ctx.lineCap = "round";
  for (let i = 0; i < 46; i++) {
    const y = topY + 8 + rand() * (392 - topY);
    const x = rand() * 560;
    const len = 12 + rand() * 30;
    const drift = Math.sin(time * 0.7 + i * 1.7) * 3;
    ctx.globalAlpha = 0.16 + rand() * 0.3;
    ctx.beginPath();
    ctx.moveTo(x + drift, y);
    ctx.quadraticCurveTo(x + drift + len / 2, y - 2.4, x + drift + len, y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

export function moonReflection(ctx, x, topY, time) {
  ctx.fillStyle = "rgba(255,236,180,0.5)";
  for (let i = 0; i < 15; i++) {
    const y = topY + 6 + i * 6.4;
    const w = 8 + i * 2.6 + Math.sin(time * 1.3 + i) * 4;
    ctx.globalAlpha = 0.34 - i * 0.016;
    ctx.beginPath();
    ctx.ellipse(x + Math.sin(i * 2.1 + time) * 5, y, w, 1.7, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function gull(ctx, x, y, scale, colour = "#e8f2f0") {
  ctx.strokeStyle = colour;
  ctx.lineWidth = 2.4 * scale;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x - 13 * scale, y);
  ctx.quadraticCurveTo(x - 5 * scale, y - 7 * scale, x, y);
  ctx.quadraticCurveTo(x + 5 * scale, y - 7 * scale, x + 13 * scale, y);
  ctx.stroke();
}

export function lampPost(ctx, x, baseY, height, lit, glow = "#ffd98a") {
  ctx.strokeStyle = "#22303c";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x, baseY);
  ctx.lineTo(x, baseY - height);
  ctx.stroke();
  ctx.fillStyle = "#22303c";
  ctx.fillRect(x - 7, baseY - height - 13, 14, 5);
  if (lit) {
    const halo = ctx.createRadialGradient(x, baseY - height - 2, 2, x, baseY - height - 2, 34);
    halo.addColorStop(0, "rgba(255,217,138,0.85)");
    halo.addColorStop(1, "rgba(255,217,138,0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(x, baseY - height - 2, 34, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = lit ? glow : "#5b6b72";
  ctx.beginPath();
  ctx.arc(x, baseY - height - 2, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#22303c";
  ctx.lineWidth = 1.6;
  ctx.stroke();
}

export function crate(ctx, x, y, size, wood = "#9a6a42") {
  ctx.fillStyle = wood;
  ctx.fillRect(x, y, size, size);
  ctx.strokeStyle = "rgba(60,35,15,0.65)";
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 1, y + 1, size - 2, size - 2);
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + size, y + size);
  ctx.moveTo(x + size, y);
  ctx.lineTo(x, y + size);
  ctx.stroke();
}

export function barrel(ctx, x, y, w, h, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(x, y, w / 2, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(x - w / 2, y, w, h);
  ctx.beginPath();
  ctx.ellipse(x, y + h, w / 2, 5, 0, 0, Math.PI);
  ctx.fill();
  ctx.strokeStyle = "rgba(30,30,40,0.45)";
  ctx.lineWidth = 2;
  for (const fy of [0.25, 0.7]) {
    ctx.beginPath();
    ctx.moveTo(x - w / 2, y + h * fy);
    ctx.lineTo(x + w / 2, y + h * fy);
    ctx.stroke();
  }
}

export function passenger(ctx, x, groundY, coat, skin = "#e8b48c", scale = 1) {
  const s = scale;
  ctx.strokeStyle = "#26313d";
  ctx.lineWidth = 4.5 * s;
  ctx.lineCap = "round";
  ctx.beginPath(); // legs
  ctx.moveTo(x, groundY - 22 * s);
  ctx.lineTo(x - 6 * s, groundY);
  ctx.moveTo(x, groundY - 22 * s);
  ctx.lineTo(x + 6 * s, groundY);
  ctx.stroke();
  ctx.fillStyle = coat; // coat
  ctx.beginPath();
  ctx.moveTo(x - 9 * s, groundY - 20 * s);
  ctx.lineTo(x - 7 * s, groundY - 46 * s);
  ctx.quadraticCurveTo(x, groundY - 52 * s, x + 7 * s, groundY - 46 * s);
  ctx.lineTo(x + 9 * s, groundY - 20 * s);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = coat; // arms
  ctx.lineWidth = 4 * s;
  ctx.beginPath();
  ctx.moveTo(x - 7 * s, groundY - 43 * s);
  ctx.lineTo(x - 13 * s, groundY - 26 * s);
  ctx.moveTo(x + 7 * s, groundY - 43 * s);
  ctx.lineTo(x + 13 * s, groundY - 27 * s);
  ctx.stroke();
  ctx.fillStyle = skin; // head
  ctx.beginPath();
  ctx.arc(x, groundY - 57 * s, 7.5 * s, 0, Math.PI * 2);
  ctx.fill();
}

export function litWindows(ctx, x, y, cols, rows, gapX, gapY, litPattern, warm = "#ffd98a", dark = "#274b5c") {
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const lit = litPattern(row, col);
      ctx.fillStyle = lit ? warm : dark;
      roundRect(ctx, x + col * gapX, y + row * gapY, 13, 15, 3);
      ctx.fill();
      if (lit) {
        ctx.fillStyle = "rgba(255,240,200,0.55)";
        ctx.fillRect(x + col * gapX + 2, y + row * gapY + 2, 4, 11);
      }
    }
  }
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function flag(ctx, x, y, w, h, colour, wave = 3) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + w / 2, y - wave, x + w, y + wave * 0.4);
  ctx.quadraticCurveTo(x + w / 2, y + h - wave, x, y + h);
  ctx.closePath();
  ctx.fill();
}

export function buoy(ctx, x, waterY, colour, bandColour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(x - 13, waterY + 8);
  ctx.lineTo(x - 7, waterY - 16);
  ctx.lineTo(x + 7, waterY - 16);
  ctx.lineTo(x + 13, waterY + 8);
  ctx.closePath();
  ctx.fill();
  if (bandColour) {
    ctx.fillStyle = bandColour;
    ctx.fillRect(x - 10.5, waterY - 6, 21, 6);
  }
  ctx.strokeStyle = "rgba(230,250,245,0.5)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(x, waterY + 10, 19, 3.4, 0, 0, Math.PI * 2);
  ctx.stroke();
}

export function skyline(ctx, baseY, colour, seed, litColour) {
  const rand = seededRandom(seed);
  let x = -6;
  while (x < 566) {
    const w = 26 + rand() * 40;
    const h = 34 + rand() * 78;
    ctx.fillStyle = colour;
    ctx.fillRect(x, baseY - h, w, h);
    if (rand() > 0.55) ctx.fillRect(x + w * 0.3, baseY - h - 9, w * 0.4, 9);
    if (litColour) {
      for (let wy = baseY - h + 9; wy < baseY - 10; wy += 13) {
        for (let wx = x + 5; wx < x + w - 6; wx += 11) {
          if (rand() > 0.52) {
            ctx.fillStyle = litColour;
            ctx.globalAlpha = 0.5 + rand() * 0.5;
            ctx.fillRect(wx, wy, 5, 7);
          }
        }
      }
      ctx.globalAlpha = 1;
    }
    x += w + 3 + rand() * 8;
  }
}

export function ferryHull(ctx, x, y, w, hullColour, stripeColour) {
  ctx.fillStyle = hullColour;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + w, y);
  ctx.lineTo(x + w - 26, y + 34);
  ctx.quadraticCurveTo(x + w / 2, y + 46, x + 24, y + 34);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = stripeColour;
  ctx.fillRect(x + 4, y + 5, w - 8, 6);
  ctx.fillStyle = "rgba(255,255,255,0.75)";
  ctx.font = "700 13px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("S.S. LUMEN", x + w / 2, y + 28);
  ctx.textAlign = "left";
}

export function smokePuffs(ctx, x, y, count, time) {
  for (let i = 0; i < count; i++) {
    const px = x - i * 17 + Math.sin(time * 0.8 + i * 1.4) * 2;
    const py = y - i * 13;
    const r = 8 + i * 3.4;
    ctx.fillStyle = `rgba(225,232,238,${0.75 - i * 0.13})`;
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.arc(px + r * 0.7, py + 3, r * 0.7, 0, Math.PI * 2);
    ctx.fill();
  }
}
