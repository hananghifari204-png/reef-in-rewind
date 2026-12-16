// Reef in Rewind — every creature and prop is painted with canvas paths.
// No image files: a scene is a list of items, each item names a painter here.

function ellipse(ctx, x, y, rx, ry, color, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

function circle(ctx, x, y, r, color) {
  ellipse(ctx, x, y, r, r, color);
}

function poly(ctx, points, color) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

function roundRect(ctx, x, y, w, h, r, color) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = color;
  ctx.fill();
}

function strokePath(ctx, points, color, width) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
}

function eye(ctx, x, y, r) {
  circle(ctx, x, y, r, '#ffffff');
  circle(ctx, x + r * 0.25, y, r * 0.52, '#12242e');
  circle(ctx, x + r * 0.45, y - r * 0.3, r * 0.18, '#ffffff');
}

function paintFish(ctx, it) {
  const s = it.s;
  const flip = it.flip ? -1 : 1;
  ctx.save();
  ctx.translate(it.x, it.y);
  ctx.scale(flip * s, s);
  // tail fin
  poly(ctx, [[-26, 0], [-46, -17], [-42, 0], [-46, 17]], it.fin);
  // body
  ellipse(ctx, 0, 0, 34, 19, it.color);
  ellipse(ctx, 6, 5, 24, 11, 'rgba(255,255,255,0.22)');
  // dorsal fin
  poly(ctx, [[-12, -15], [2, -27], [14, -14]], it.fin);
  // stripes, count is a favourite hiding place for a difference
  const stripes = it.stripes ?? 2;
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, 0, 34, 19, 0, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = it.fin;
  for (let i = 0; i < stripes; i++) {
    const sx = -14 + i * 13;
    ctx.fillRect(sx, -20, 6, 40);
  }
  ctx.restore();
  // side fin
  ellipse(ctx, -2, 6, 11, 6, it.fin, 0.6);
  eye(ctx, 20, -5, 5.2);
  ctx.beginPath();
  ctx.arc(29, 4, 5, 0.3, 2.4);
  ctx.strokeStyle = 'rgba(10,30,40,0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

function paintTurtle(ctx, it) {
  const s = it.s;
  const flip = it.flip ? -1 : 1;
  ctx.save();
  ctx.translate(it.x, it.y);
  ctx.scale(flip * s, s);
  // flippers, reaching out past the shell rim
  ellipse(ctx, -40, 20, 20, 9, it.color, 0.7);
  ellipse(ctx, 38, 24, 21, 9, it.color, -0.55);
  ellipse(ctx, -46, -12, 17, 8, it.color, -0.75);
  ellipse(ctx, 34, -24, 16, 8, it.color, 0.65);
  // neck and head first, so the shell overlaps the join
  strokePath(ctx, [[34, -6], [56, -10]], it.color, 17);
  // shell with a pale rim
  ellipse(ctx, 0, 0, 46, 32, '#e9f2d8');
  ellipse(ctx, 0, 0, 44, 30, it.shell);
  ellipse(ctx, 0, -3, 36, 23, it.color);
  // shell plates
  const plates = it.plates ?? 5;
  for (let i = 0; i < plates; i++) {
    const px = -24 + (i % 3) * 24;
    const py = i < 3 ? -10 : 9;
    ellipse(ctx, px + (i < 3 ? 0 : 12), py, 10, 8, it.shell);
  }
  // head
  circle(ctx, 62, -11, 15, it.color);
  ellipse(ctx, 58, -18, 8, 5, 'rgba(255,255,255,0.3)', -0.5);
  eye(ctx, 68, -15, 4.2);
  circle(ctx, 70, -5, 4.5, 'rgba(255,150,180,0.5)');
  ctx.beginPath();
  ctx.arc(71, -5, 5.5, 0.2, 1.9);
  ctx.strokeStyle = 'rgba(10,40,30,0.6)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

function paintOctopus(ctx, it) {
  const s = it.s;
  ctx.save();
  ctx.translate(it.x, it.y);
  ctx.scale(s, s);
  // tentacles
  for (let i = 0; i < 6; i++) {
    const tx = -34 + i * 14;
    const sway = (i % 2 === 0 ? 1 : -1) * (it.sway ?? 6);
    strokePath(ctx, [[tx, 14], [tx + sway, 34], [tx - sway, 50]], it.color, 11);
    circle(ctx, tx - sway, 50, 5.5, it.color);
  }
  // dome head
  ctx.beginPath();
  ctx.ellipse(0, 2, 40, 36, 0, Math.PI, 0);
  ctx.lineTo(40, 18);
  ctx.quadraticCurveTo(0, 30, -40, 18);
  ctx.closePath();
  ctx.fillStyle = it.color;
  ctx.fill();
  ellipse(ctx, -14, -20, 15, 9, 'rgba(255,255,255,0.25)', -0.5);
  // spots
  const spots = it.spots ?? 3;
  for (let i = 0; i < spots; i++) {
    circle(ctx, -22 + i * 20, -26 + (i % 2) * 9, 5, it.fin);
  }
  eye(ctx, -15, 2, 7);
  eye(ctx, 15, 2, 7);
  ctx.beginPath();
  ctx.arc(0, 12, 8, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.strokeStyle = 'rgba(40,10,40,0.65)';
  ctx.lineWidth = 2.6;
  ctx.stroke();
  circle(ctx, -27, 13, 6, 'rgba(255,150,180,0.55)');
  circle(ctx, 27, 13, 6, 'rgba(255,150,180,0.55)');
  ctx.restore();
}

function paintJelly(ctx, it) {
  const s = it.s;
  ctx.save();
  ctx.translate(it.x, it.y);
  ctx.scale(s, s);
  if (it.glow) {
    const halo = ctx.createRadialGradient(0, 0, 4, 0, 0, 62);
    halo.addColorStop(0, 'rgba(150,240,255,0.5)');
    halo.addColorStop(1, 'rgba(150,240,255,0)');
    circle(ctx, 0, 6, 62, halo);
  }
  // trailing tentacles
  const arms = it.arms ?? 5;
  for (let i = 0; i < arms; i++) {
    const ax = -24 + i * (48 / Math.max(1, arms - 1));
    strokePath(ctx, [[ax, 12], [ax + 7, 34], [ax - 6, 56], [ax + 4, 74]], it.fin, 4.5);
  }
  // bell
  ctx.beginPath();
  ctx.ellipse(0, 4, 34, 28, 0, Math.PI, 0);
  ctx.quadraticCurveTo(18, 18, 0, 12);
  ctx.quadraticCurveTo(-18, 18, -34, 4);
  ctx.closePath();
  ctx.fillStyle = it.color;
  ctx.fill();
  ellipse(ctx, -11, -12, 12, 7, 'rgba(255,255,255,0.45)', -0.5);
  eye(ctx, -10, 0, 4);
  eye(ctx, 10, 0, 4);
  ctx.restore();
}

function paintCrab(ctx, it) {
  const s = it.s;
  ctx.save();
  ctx.translate(it.x, it.y);
  ctx.scale(s, s);
  // legs
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      strokePath(ctx, [[side * 24, 6 + i * 4], [side * 44, 12 + i * 7], [side * 52, 26 + i * 4]], it.color, 6);
    }
    // claw arm and claw
    strokePath(ctx, [[side * 20, -8], [side * 38, -22]], it.color, 8);
    circle(ctx, side * 44, -28, 13, it.color);
    poly(ctx, [[side * 44, -40], [side * 58, -34], [side * 46, -26]], it.fin);
  }
  ellipse(ctx, 0, 0, 32, 21, it.color);
  ellipse(ctx, 0, -5, 24, 13, 'rgba(255,255,255,0.2)');
  // eye stalks
  strokePath(ctx, [[-10, -16], [-12, -30]], it.color, 5);
  strokePath(ctx, [[10, -16], [12, -30]], it.color, 5);
  eye(ctx, -12, -33, 5.5);
  eye(ctx, 12, -33, 5.5);
  ctx.beginPath();
  ctx.arc(0, 4, 9, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.strokeStyle = 'rgba(60,15,5,0.6)';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.restore();
}

function paintSeahorse(ctx, it) {
  const s = it.s;
  const flip = it.flip ? -1 : 1;
  ctx.save();
  ctx.translate(it.x, it.y);
  ctx.scale(flip * s, s);
  strokePath(ctx, [[2, -34], [-6, -12], [4, 8], [-4, 26], [10, 38], [22, 30]], it.color, 15);
  // belly ridges
  for (let i = 0; i < 4; i++) {
    strokePath(ctx, [[-8, -16 + i * 13], [8, -12 + i * 13]], it.fin, 3.4);
  }
  // head and snout
  circle(ctx, 8, -38, 12, it.color);
  roundRect(ctx, 16, -42, 20, 8, 4, it.color);
  // coronet spikes
  const spikes = it.spikes ?? 3;
  for (let i = 0; i < spikes; i++) {
    poly(ctx, [[-2 + i * 7, -47], [2 + i * 7, -60], [7 + i * 7, -47]], it.fin);
  }
  // back fin
  ellipse(ctx, -14, -4, 13, 7, it.fin, -0.7);
  eye(ctx, 11, -41, 4);
  ctx.restore();
}

function paintStar(ctx, it) {
  const s = it.s;
  ctx.save();
  ctx.translate(it.x, it.y);
  ctx.rotate(it.rot ?? 0);
  ctx.scale(s, s);
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 30 : 14;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = it.color;
  ctx.fill();
  ctx.lineJoin = 'round';
  ctx.strokeStyle = it.color;
  ctx.lineWidth = 7;
  ctx.stroke();
  const dots = it.dots ?? 5;
  for (let i = 0; i < dots; i++) {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
    circle(ctx, Math.cos(a) * 16, Math.sin(a) * 16, 3.2, 'rgba(255,255,255,0.75)');
  }
  eye(ctx, -6, -2, 3.4);
  eye(ctx, 6, -2, 3.4);
  ctx.restore();
}

function paintShell(ctx, it) {
  const s = it.s;
  ctx.save();
  ctx.translate(it.x, it.y);
  ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(-30, 16);
  ctx.quadraticCurveTo(-34, -22, 0, -26);
  ctx.quadraticCurveTo(34, -22, 30, 16);
  ctx.quadraticCurveTo(0, 26, -30, 16);
  ctx.closePath();
  ctx.fillStyle = it.color;
  ctx.fill();
  // fan ribs
  const ribs = it.ribs ?? 5;
  for (let i = 0; i < ribs; i++) {
    const rx = -22 + i * (44 / Math.max(1, ribs - 1));
    strokePath(ctx, [[0, 18], [rx, -16]], it.fin, 3.4);
  }
  ellipse(ctx, 0, 18, 12, 6, it.fin);
  ctx.restore();
}

function paintClam(ctx, it) {
  const s = it.s;
  ctx.save();
  ctx.translate(it.x, it.y);
  ctx.scale(s, s);
  // top shell, lifted when open
  ctx.save();
  ctx.translate(-34, 8);
  ctx.rotate(it.open ? -0.62 : -0.08);
  ctx.beginPath();
  ctx.ellipse(34, 0, 38, 24, 0, Math.PI, 0);
  ctx.closePath();
  ctx.fillStyle = it.color;
  ctx.fill();
  for (let i = 0; i < 4; i++) {
    strokePath(ctx, [[8 + i * 17, -4], [14 + i * 15, -20]], it.fin, 3.2);
  }
  ctx.restore();
  // bottom shell
  ctx.beginPath();
  ctx.ellipse(0, 8, 38, 24, 0, 0, Math.PI);
  ctx.closePath();
  ctx.fillStyle = it.fin;
  ctx.fill();
  ellipse(ctx, 0, 8, 34, 9, '#f7e8f2');
  if (it.open) {
    circle(ctx, 2, 2, 11, '#ffffff');
    circle(ctx, -2, -2, 4, 'rgba(190,220,255,0.9)');
  }
  ctx.restore();
}

function paintCoral(ctx, it) {
  const s = it.s;
  ctx.save();
  ctx.translate(it.x, it.y);
  ctx.scale(s, s);
  const branches = it.branches ?? 5;
  for (let i = 0; i < branches; i++) {
    const bx = -26 + i * (52 / Math.max(1, branches - 1));
    const h = 44 + ((i * 37) % 26);
    strokePath(ctx, [[bx, 26], [bx + (i % 2 ? 8 : -8), 26 - h * 0.55], [bx + (i % 2 ? 14 : -14), 26 - h]], it.color, 11);
    circle(ctx, bx + (i % 2 ? 14 : -14), 26 - h, 7, it.fin);
    strokePath(ctx, [[bx, 26 - h * 0.45], [bx + (i % 2 ? -16 : 16), 26 - h * 0.72]], it.color, 7);
    circle(ctx, bx + (i % 2 ? -16 : 16), 26 - h * 0.72, 5, it.fin);
  }
  ellipse(ctx, 0, 28, 36, 10, 'rgba(0,0,0,0.14)');
  ctx.restore();
}

function paintAnemone(ctx, it) {
  const s = it.s;
  ctx.save();
  ctx.translate(it.x, it.y);
  ctx.scale(s, s);
  const arms = it.arms ?? 9;
  for (let i = 0; i < arms; i++) {
    const a = Math.PI + (i / (arms - 1)) * Math.PI;
    const tx = Math.cos(a) * 34;
    const ty = Math.sin(a) * 30 + 12;
    strokePath(ctx, [[0, 14], [tx * 0.6, ty * 0.7], [tx, ty]], it.color, 7);
    circle(ctx, tx, ty, 5.5, it.fin);
  }
  ellipse(ctx, 0, 16, 24, 12, it.fin);
  ctx.restore();
}

function paintWeed(ctx, it) {
  const s = it.s;
  ctx.save();
  ctx.translate(it.x, it.y);
  ctx.scale(s, s);
  const blades = it.blades ?? 4;
  for (let i = 0; i < blades; i++) {
    const bx = -20 + i * (40 / Math.max(1, blades - 1));
    const h = 62 + ((i * 29) % 34);
    const lean = it.lean ?? 10;
    strokePath(ctx, [[bx, 34], [bx - lean, 34 - h * 0.5], [bx + lean, 34 - h]], it.color, 9);
    ellipse(ctx, bx + lean, 34 - h, 6, 10, it.fin, 0.4);
  }
  ctx.restore();
}

function paintRock(ctx, it) {
  const s = it.s;
  ctx.save();
  ctx.translate(it.x, it.y);
  ctx.scale(s, s);
  poly(ctx, [[-42, 24], [-34, -8], [-12, -26], [16, -30], [38, -10], [44, 24]], it.color);
  poly(ctx, [[-12, -26], [16, -30], [24, -6], [-2, 2], [-20, -8]], 'rgba(255,255,255,0.18)');
  const barnacles = it.barnacles ?? 3;
  for (let i = 0; i < barnacles; i++) {
    circle(ctx, -24 + i * 20, 12 - (i % 2) * 12, 5, '#e8e2d4');
    circle(ctx, -24 + i * 20, 12 - (i % 2) * 12, 2.2, '#9a927e');
  }
  ctx.restore();
}

function paintChest(ctx, it) {
  const s = it.s;
  ctx.save();
  ctx.translate(it.x, it.y);
  ctx.scale(s, s);
  if (it.open) {
    // gold spilling out
    ellipse(ctx, 0, -16, 34, 13, '#ffd94d');
    for (let i = 0; i < 7; i++) circle(ctx, -26 + i * 9, -20 - (i % 3) * 5, 6, '#ffe98a');
    // lid thrown back
    ctx.save();
    ctx.translate(-40, -12);
    ctx.rotate(-0.85);
    roundRect(ctx, 0, -20, 80, 22, 10, it.color);
    ctx.restore();
  } else {
    ctx.beginPath();
    ctx.ellipse(0, -12, 42, 24, 0, Math.PI, 0);
    ctx.closePath();
    ctx.fillStyle = it.color;
    ctx.fill();
  }
  roundRect(ctx, -42, -14, 84, 46, 6, it.color);
  // planks and bands
  for (const px of [-28, 0, 28]) {
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    ctx.fillRect(px - 2, -14, 4, 46);
  }
  ctx.fillStyle = it.fin;
  ctx.fillRect(-42, -16, 84, 7);
  ctx.fillRect(-42, 22, 84, 7);
  // lock
  roundRect(ctx, -9, -10, 18, 22, 4, '#ffd94d');
  circle(ctx, 0, -1, 4.5, '#7a5a12');
  ctx.fillStyle = '#7a5a12';
  ctx.fillRect(-2, -1, 4, 8);
  ctx.restore();
}

function paintAnchor(ctx, it) {
  const s = it.s;
  ctx.save();
  ctx.translate(it.x, it.y);
  ctx.rotate(it.rot ?? 0.18);
  ctx.scale(s, s);
  circle(ctx, 0, -44, 11, 'rgba(0,0,0,0)');
  ctx.beginPath();
  ctx.arc(0, -44, 11, 0, Math.PI * 2);
  ctx.strokeStyle = it.color;
  ctx.lineWidth = 7;
  ctx.stroke();
  strokePath(ctx, [[0, -34], [0, 40]], it.color, 10);
  strokePath(ctx, [[-26, -22], [26, -22]], it.color, 8);
  ctx.beginPath();
  ctx.arc(0, 8, 38, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.strokeStyle = it.color;
  ctx.lineWidth = 10;
  ctx.stroke();
  poly(ctx, [[-44, 26], [-30, 14], [-26, 34]], it.color);
  poly(ctx, [[44, 26], [30, 14], [26, 34]], it.color);
  const wraps = it.wraps ?? 3;
  for (let i = 0; i < wraps; i++) {
    strokePath(ctx, [[-7, -12 + i * 14], [7, -6 + i * 14]], it.fin, 5);
  }
  ctx.restore();
}

function paintShip(ctx, it) {
  const s = it.s;
  ctx.save();
  ctx.translate(it.x, it.y);
  ctx.rotate(it.rot ?? -0.06);
  ctx.scale(s, s);
  // mast and tattered sail
  strokePath(ctx, [[-6, -18], [-6, -104]], '#6b4a2c', 8);
  strokePath(ctx, [[-44, -92], [34, -92]], '#6b4a2c', 6);
  poly(ctx, [[-40, -90], [30, -90], [18, -38], [-4, -50], [-26, -36]], it.sail);
  // flag on the masthead
  if (it.flag) poly(ctx, [[-6, -104], [26, -97], [-6, -89]], it.flag);
  // hull
  poly(ctx, [[-86, -20], [88, -20], [62, 34], [-52, 34]], it.color);
  poly(ctx, [[88, -20], [104, -44], [70, -20]], it.color);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(-80, -6, 158, 6);
  ctx.fillRect(-68, 12, 140, 6);
  // portholes
  const ports = it.ports ?? 4;
  for (let i = 0; i < ports; i++) {
    circle(ctx, -52 + i * 34, 2, 8, '#2c2118');
    ctx.beginPath();
    ctx.arc(-52 + i * 34, 2, 8, 0, Math.PI * 2);
    ctx.strokeStyle = '#c9a45c';
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  ctx.restore();
}

function paintBottle(ctx, it) {
  const s = it.s;
  ctx.save();
  ctx.translate(it.x, it.y);
  ctx.rotate(it.rot ?? 0.5);
  ctx.scale(s, s);
  roundRect(ctx, -13, -30, 26, 62, 9, it.color);
  roundRect(ctx, -7, -48, 14, 22, 5, it.color);
  roundRect(ctx, -8, -56, 16, 11, 3, '#c9a45c');
  // rolled map inside
  roundRect(ctx, -8, -16, 16, 40, 6, '#f3e5c3');
  strokePath(ctx, [[-4, -6], [3, 2], [-3, 12]], '#b0573a', 2.4);
  if (it.mark) {
    strokePath(ctx, [[-4, 16], [4, 24]], '#c22f2f', 3);
    strokePath(ctx, [[4, 16], [-4, 24]], '#c22f2f', 3);
  }
  ellipse(ctx, -6, -8, 4, 20, 'rgba(255,255,255,0.35)');
  ctx.restore();
}

function paintKey(ctx, it) {
  const s = it.s;
  ctx.save();
  ctx.translate(it.x, it.y);
  ctx.rotate(it.rot ?? -0.4);
  ctx.scale(s, s);
  ctx.beginPath();
  ctx.arc(-26, 0, 15, 0, Math.PI * 2);
  ctx.strokeStyle = it.color;
  ctx.lineWidth = 8;
  ctx.stroke();
  strokePath(ctx, [[-12, 0], [38, 0]], it.color, 9);
  const teeth = it.teeth ?? 2;
  for (let i = 0; i < teeth; i++) {
    strokePath(ctx, [[24 + i * 13, 0], [24 + i * 13, 15]], it.color, 8);
  }
  circle(ctx, -26, 0, 5, it.fin);
  ctx.restore();
}

function paintPearls(ctx, it) {
  const s = it.s;
  ctx.save();
  ctx.translate(it.x, it.y);
  ctx.scale(s, s);
  const count = it.count ?? 5;
  for (let i = 0; i < count; i++) {
    const px = -34 + i * (68 / Math.max(1, count - 1 || 1));
    const py = Math.sin(i * 1.4) * 7;
    circle(ctx, px, py, 9, '#fdf6ec');
    circle(ctx, px - 3, py - 3, 3, 'rgba(170,210,255,0.9)');
  }
  ctx.restore();
}

function paintBubbles(ctx, it, time) {
  const s = it.s;
  const count = it.count ?? 6;
  for (let i = 0; i < count; i++) {
    const bx = it.x + Math.sin(i * 2.3) * 22 * s;
    const rise = ((time * 14 + i * 37) % 90) * s;
    const by = it.y - rise;
    const r = (4 + (i % 3) * 2.4) * s;
    ctx.beginPath();
    ctx.arc(bx, by, r, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(220,245,255,0.75)';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    circle(ctx, bx - r * 0.35, by - r * 0.35, r * 0.28, 'rgba(255,255,255,0.85)');
  }
}

function paintPillar(ctx, it) {
  const s = it.s;
  ctx.save();
  ctx.translate(it.x, it.y);
  ctx.scale(s, s);
  roundRect(ctx, -30, -96, 60, 16, 4, it.color);
  roundRect(ctx, -24, -80, 48, 128, 5, it.color);
  for (const px of [-14, 0, 14]) {
    ctx.fillStyle = 'rgba(0,0,0,0.14)';
    ctx.fillRect(px - 2.5, -80, 5, 128);
  }
  roundRect(ctx, -32, 48, 64, 16, 4, it.color);
  // carved wave band
  const waves = it.waves ?? 3;
  for (let i = 0; i < waves; i++) {
    ctx.beginPath();
    ctx.arc(-15 + i * 15, -58, 7, Math.PI, 0);
    ctx.strokeStyle = it.fin;
    ctx.lineWidth = 3.4;
    ctx.stroke();
  }
  if (it.crack) {
    strokePath(ctx, [[8, -40], [-2, -12], [10, 14], [0, 42]], 'rgba(40,36,30,0.65)', 3);
  }
  ctx.restore();
}

function paintStatue(ctx, it) {
  const s = it.s;
  ctx.save();
  ctx.translate(it.x, it.y);
  ctx.scale(s, s);
  // coiled sea-serpent statue on a plinth
  roundRect(ctx, -40, 44, 80, 18, 4, it.fin);
  strokePath(ctx, [[-30, 44], [-34, 8], [-8, -12], [22, -2], [30, -30]], it.color, 19);
  // head
  ellipse(ctx, 36, -38, 19, 14, it.color, -0.4);
  poly(ctx, [[48, -46], [66, -38], [47, -30]], it.color);
  const horns = it.horns ?? 2;
  for (let i = 0; i < horns; i++) {
    poly(ctx, [[24 + i * 12, -50], [28 + i * 12, -70], [36 + i * 12, -50]], it.fin);
  }
  circle(ctx, 40, -42, 4.6, it.gem ? '#ff5470' : '#33424c');
  // belly scales
  for (let i = 0; i < 4; i++) {
    strokePath(ctx, [[-26 + i * 16, 34 - i * 11], [-12 + i * 16, 40 - i * 11]], it.fin, 3.4);
  }
  ctx.restore();
}

function paintLanternFish(ctx, it) {
  // deep-sea anglerfish; its lure is a glowing bulb, not a lantern
  const s = it.s;
  const flip = it.flip ? -1 : 1;
  ctx.save();
  ctx.translate(it.x, it.y);
  ctx.scale(flip * s, s);
  poly(ctx, [[-30, 0], [-52, -20], [-48, 0], [-52, 20]], it.fin);
  ellipse(ctx, 0, 0, 40, 27, it.color);
  ellipse(ctx, 8, 9, 26, 14, 'rgba(255,255,255,0.12)');
  // teeth
  const teeth = it.teeth ?? 5;
  for (let i = 0; i < teeth; i++) {
    const tx = 14 + i * 6;
    poly(ctx, [[tx, 12], [tx + 3, 24], [tx + 6, 12]], '#f4fbff');
  }
  ctx.beginPath();
  ctx.arc(22, 8, 17, 0.1 * Math.PI, 0.75 * Math.PI);
  ctx.strokeStyle = 'rgba(0,0,0,0.55)';
  ctx.lineWidth = 3;
  ctx.stroke();
  eye(ctx, 18, -12, 6);
  // lure stalk and bulb
  strokePath(ctx, [[6, -24], [26, -46], [46, -42]], it.fin, 4);
  const halo = ctx.createRadialGradient(50, -40, 2, 50, -40, 34);
  halo.addColorStop(0, 'rgba(255,240,170,0.95)');
  halo.addColorStop(0.35, 'rgba(255,214,90,0.55)');
  halo.addColorStop(1, 'rgba(255,214,90,0)');
  circle(ctx, 50, -40, 34, halo);
  circle(ctx, 50, -40, 8, it.bulb ?? '#ffe98a');
  // glow spots along the flank
  const spots = it.spots ?? 4;
  for (let i = 0; i < spots; i++) {
    circle(ctx, -24 + i * 13, 14 - (i % 2) * 6, 3.4, '#9be8ff');
  }
  ctx.restore();
}

function paintCrystal(ctx, it) {
  const s = it.s;
  ctx.save();
  ctx.translate(it.x, it.y);
  ctx.scale(s, s);
  const shards = it.shards ?? 3;
  for (let i = 0; i < shards; i++) {
    const bx = -24 + i * 24;
    const h = 58 - Math.abs(i - 1) * 16;
    poly(ctx, [[bx - 12, 30], [bx, 30 - h], [bx + 12, 30]], it.color);
    poly(ctx, [[bx, 30 - h], [bx + 12, 30], [bx, 30]], 'rgba(255,255,255,0.28)');
  }
  ellipse(ctx, 0, 32, 40, 9, 'rgba(0,0,0,0.25)');
  ctx.restore();
}

const PAINTERS = {
  fish: paintFish,
  turtle: paintTurtle,
  octopus: paintOctopus,
  jelly: paintJelly,
  crab: paintCrab,
  seahorse: paintSeahorse,
  star: paintStar,
  shell: paintShell,
  clam: paintClam,
  coral: paintCoral,
  anemone: paintAnemone,
  weed: paintWeed,
  rock: paintRock,
  chest: paintChest,
  anchor: paintAnchor,
  ship: paintShip,
  bottle: paintBottle,
  key: paintKey,
  pearls: paintPearls,
  bubbles: paintBubbles,
  pillar: paintPillar,
  statue: paintStatue,
  angler: paintLanternFish,
  crystal: paintCrystal,
};

export function paintBackdrop(ctx, level, w, h, time) {
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, level.sky[0]);
  grad.addColorStop(1, level.sky[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
  // god rays slanting through the water
  ctx.save();
  ctx.globalAlpha = level.rays;
  ctx.fillStyle = '#eaffff';
  for (let i = 0; i < 5; i++) {
    const rx = 40 + i * 125 + Math.sin(time * 0.4 + i) * 6;
    poly(ctx, [[rx, 0], [rx + 44, 0], [rx + 118, h * 0.78], [rx + 52, h * 0.78]], '#eaffff');
  }
  ctx.restore();
  // distant silhouettes
  ctx.fillStyle = level.far;
  ctx.beginPath();
  ctx.moveTo(0, h * 0.82);
  for (let x = 0; x <= w; x += 40) {
    ctx.lineTo(x, h * 0.82 - Math.abs(Math.sin(x * 0.021 + level.seed)) * 46);
  }
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();
  // sandy floor with a soft dune line
  ctx.fillStyle = level.sand;
  ctx.beginPath();
  ctx.moveTo(0, h * 0.9);
  ctx.quadraticCurveTo(w * 0.3, h * 0.845, w * 0.55, h * 0.9);
  ctx.quadraticCurveTo(w * 0.8, h * 0.94, w, h * 0.89);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  for (let i = 0; i < 26; i++) {
    const gx = (i * 173 + level.seed * 31) % w;
    const gy = h * 0.9 + ((i * 57) % 34);
    ellipse(ctx, gx, gy, 7, 2.4, 'rgba(255,255,255,0.16)');
  }
  // drifting plankton motes
  for (let i = 0; i < 30; i++) {
    const mx = (i * 211 + Math.sin(time * 0.7 + i * 1.7) * 9 + w) % w;
    const my = (i * 97 + time * 6) % (h * 0.86);
    circle(ctx, mx, my, 1.7, 'rgba(235,255,255,0.5)');
  }
}

export function paintScene(ctx, level, items, w, h, time) {
  paintBackdrop(ctx, level, w, h, time);
  for (const item of items) {
    const painter = PAINTERS[item.kind];
    if (painter) painter(ctx, item, time);
  }
}
