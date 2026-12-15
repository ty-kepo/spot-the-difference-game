// Twin Lanterns — three hand-drawn scenes. Each painter draws the same
// picture twice; the right-hand copy applies a set of small changes, and
// every change is registered as a clickable difference.

export const PW = 560; // panel width
export const PH = 500; // panel height

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
function circ(c, x, y, r, fill) {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function tri(c, x1, y1, x2, y2, x3, y3, fill) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineTo(x3, y3);
  c.closePath(); c.fillStyle = fill; c.fill();
}
function lantern(c, x, y, s, body, glow) {
  if (glow) {
    const g = c.createRadialGradient(x, y, 2, x, y, 34 * s);
    g.addColorStop(0, 'rgba(255,196,86,.55)');
    g.addColorStop(1, 'rgba(255,196,86,0)');
    c.fillStyle = g; c.beginPath(); c.arc(x, y, 34 * s, 0, Math.PI * 2); c.fill();
  }
  c.strokeStyle = 'rgba(40,24,16,.8)'; c.lineWidth = 1.6 * s;
  c.beginPath(); c.moveTo(x, y - 26 * s); c.lineTo(x, y - 13 * s); c.stroke();
  c.fillStyle = body;
  c.beginPath(); c.ellipse(x, y, 13 * s, 16 * s, 0, 0, Math.PI * 2); c.fill();
  c.strokeStyle = 'rgba(90,40,20,.45)'; c.lineWidth = 1.2 * s;
  for (const dx of [-8, -4, 0, 4, 8]) {
    c.beginPath(); c.ellipse(x, y, Math.abs(dx) * s + 0.1, 16 * s, 0, 0, Math.PI * 2); c.stroke();
  }
  c.fillStyle = '#5a3418';
  c.fillRect(x - 6 * s, y - 18 * s, 12 * s, 4 * s);
  c.fillRect(x - 6 * s, y + 14 * s, 12 * s, 4 * s);
  c.strokeStyle = '#c93b2e'; c.lineWidth = 2 * s;
  c.beginPath(); c.moveTo(x, y + 18 * s); c.lineTo(x, y + 27 * s); c.stroke();
}
function star(c, x, y, r, fill) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 ? r * 0.45 : r;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    i ? c.lineTo(px, py) : c.moveTo(px, py);
  }
  c.closePath(); c.fillStyle = fill; c.fill();
}
function cloud(c, x, y, s, fill) {
  c.fillStyle = fill;
  for (const [dx, dy, r] of [[0, 0, 22], [24, 4, 17], [-25, 5, 16], [6, -9, 16]]) {
    c.beginPath(); c.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2); c.fill();
  }
}
function bird(c, x, y, s, col) {
  c.strokeStyle = col; c.lineWidth = 2.4 * s; c.lineCap = 'round';
  c.beginPath();
  c.moveTo(x - 13 * s, y); c.quadraticCurveTo(x - 5 * s, y - 8 * s, x, y);
  c.quadraticCurveTo(x + 5 * s, y - 8 * s, x + 13 * s, y);
  c.stroke();
}
function windowLit(c, x, y, w, h, lit) {
  c.fillStyle = lit ? '#ffd97a' : '#33415e';
  c.fillRect(x, y, w, h);
  c.strokeStyle = 'rgba(20,16,30,.7)'; c.lineWidth = 2;
  c.strokeRect(x, y, w, h);
  c.beginPath();
  c.moveTo(x + w / 2, y); c.lineTo(x + w / 2, y + h);
  c.moveTo(x, y + h / 2); c.lineTo(x + w, y + h / 2);
  c.stroke();
}

// ---------------------------------------------------------------- harbour
function paintHarbour(c, d) {
  const sky = c.createLinearGradient(0, 0, 0, 330);
  sky.addColorStop(0, '#2c2a5e'); sky.addColorStop(.55, '#8a4a7d');
  sky.addColorStop(1, '#f2a65a');
  c.fillStyle = sky; c.fillRect(0, 0, PW, 335);

  // moon (diff: crescent flips)
  circ(c, 478, 66, 30, '#f7e8b0');
  circ(c, d.has('moon') ? 462 : 494, 58, 26, '#37336a');
  for (const [x, y, r] of [[60, 50, 3], [140, 34, 2.4], [250, 58, 2.8], [350, 38, 2.2], [420, 110, 2.4], [95, 105, 2.2], [205, 92, 2]])
    star(c, x, y, r + 2, 'rgba(255,240,200,.9)');
  cloud(c, 120, 92, 1, 'rgba(70,52,110,.75)');
  cloud(c, 330, 130, .8, 'rgba(96,60,116,.7)');
  bird(c, 210, 120, 1, '#241f45');
  bird(c, 262, 98, .75, '#241f45');
  if (!d.has('bird')) bird(c, 160, 150, .85, '#241f45');

  // distant hills + lighthouse
  c.fillStyle = '#4a3566';
  c.beginPath(); c.moveTo(0, 335);
  c.quadraticCurveTo(90, 262, 200, 318);
  c.quadraticCurveTo(310, 268, 430, 322);
  c.quadraticCurveTo(510, 292, PW, 330);
  c.lineTo(PW, 335); c.closePath(); c.fill();
  // lighthouse stripes (diff: middle band colour)
  const lx = 66;
  c.fillStyle = '#e8e2d4'; c.fillRect(lx - 13, 196, 26, 122);
  c.fillStyle = '#c93b2e'; c.fillRect(lx - 13, 196, 26, 24);
  c.fillStyle = d.has('lighthouse') ? '#2e7d8c' : '#c93b2e';
  c.fillRect(lx - 13, 244, 26, 24);
  c.fillStyle = '#c93b2e'; c.fillRect(lx - 13, 292, 26, 24);
  c.fillStyle = '#33304f'; c.fillRect(lx - 16, 182, 32, 14);
  circ(c, lx, 175, 9, '#ffd97a');
  tri(c, lx - 15, 168, lx + 15, 168, lx, 148, '#33304f');
  const beam = c.createLinearGradient(lx, 175, 330, 235);
  beam.addColorStop(0, 'rgba(255,220,130,.5)'); beam.addColorStop(1, 'rgba(255,220,130,0)');
  c.fillStyle = beam;
  c.beginPath(); c.moveTo(lx + 8, 168); c.lineTo(340, 205); c.lineTo(340, 268); c.lineTo(lx + 8, 183);
  c.closePath(); c.fill();

  // sea
  const sea = c.createLinearGradient(0, 335, 0, PH);
  sea.addColorStop(0, '#e8875a'); sea.addColorStop(.25, '#7a4a7e'); sea.addColorStop(1, '#232350');
  c.fillStyle = sea; c.fillRect(0, 335, PW, PH - 335);
  c.strokeStyle = 'rgba(255,205,140,.5)'; c.lineWidth = 2; c.lineCap = 'round';
  const waves = [[40, 360, 46], [150, 378, 60], [300, 362, 52], [440, 384, 64], [90, 412, 58],
    [250, 428, 70], [410, 420, 54], [180, 458, 64], [350, 466, 58], [500, 448, 44]];
  for (const [x, y, w] of waves) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y); c.stroke(); }

  // big boat (diff: sail emblem)
  const bx = 300, by = 356;
  c.strokeStyle = '#3a2418'; c.lineWidth = 5;
  c.beginPath(); c.moveTo(bx, by - 118); c.lineTo(bx, by + 6); c.stroke();
  tri(c, bx + 6, by - 112, bx + 6, by - 8, bx + 78, by - 8, '#f4ead2');
  tri(c, bx - 6, by - 100, bx - 6, by - 8, bx - 62, by - 8, '#e9d9b8');
  if (d.has('sail')) star(c, bx + 30, by - 52, 15, '#c93b2e');
  else { circ(c, bx + 30, by - 52, 13, '#2e7d8c'); circ(c, bx + 30, by - 52, 6, '#f4ead2'); }
  // flag (diff: colour)
  tri(c, bx, by - 118, bx, by - 102, bx + 30, by - 110, d.has('flag') ? '#2e7d8c' : '#c93b2e');
  c.fillStyle = '#6e3b22';
  c.beginPath(); c.moveTo(bx - 86, by); c.lineTo(bx + 92, by);
  c.lineTo(bx + 64, by + 30); c.lineTo(bx - 56, by + 30); c.closePath(); c.fill();
  c.fillStyle = '#8a4f2c'; c.fillRect(bx - 86, by - 4, 178, 8);
  for (let i = 0; i < 4; i++) circ(c, bx - 46 + i * 32, by + 14, 6, '#ffd97a');
  lantern(c, bx + 84, by - 34, .8, '#ffb347', true);

  // small boat (diff: lantern missing)
  const sx = 128, sy = 424;
  c.fillStyle = '#54301e';
  c.beginPath(); c.moveTo(sx - 52, sy); c.lineTo(sx + 56, sy);
  c.lineTo(sx + 38, sy + 20); c.lineTo(sx - 34, sy + 20); c.closePath(); c.fill();
  c.strokeStyle = '#3a2418'; c.lineWidth = 4;
  c.beginPath(); c.moveTo(sx + 34, sy); c.lineTo(sx + 34, sy - 52); c.stroke();
  if (!d.has('boatlantern')) lantern(c, sx + 34, sy - 34, .85, '#ff8a5c', true);
  circ(c, sx - 14, sy - 16, 9, '#e8b48c');           // fisher head
  c.fillStyle = '#2e5e6e'; rr(c, sx - 26, sy - 8, 24, 14, 5); c.fill();
  tri(c, sx - 30, sy - 22, sx + 2, sy - 22, sx - 14, sy - 34, '#d9a441'); // hat

  // pier + crates + cat (diff: cat tail / extra crate star)
  c.fillStyle = '#4a2e1e'; c.fillRect(392, 438, 168, 12);
  for (const px of [404, 462, 528]) c.fillRect(px, 450, 10, 50);
  c.fillStyle = '#9a6a38'; c.fillRect(452, 404, 36, 34); c.fillRect(492, 412, 30, 26);
  c.strokeStyle = '#6e4a24'; c.lineWidth = 2;
  c.strokeRect(452, 404, 36, 34); c.strokeRect(492, 412, 30, 26);
  if (d.has('crate')) star(c, 470, 421, 10, '#ffd97a');
  lantern(c, 416, 398, 1, '#ff6b5c', true);
  c.strokeStyle = '#3a2418'; c.lineWidth = 4;
  c.beginPath(); c.moveTo(416, 438); c.lineTo(416, 372); c.stroke();
  // cat silhouette
  const cx = 530, cy = 424;
  c.fillStyle = '#1d1830';
  c.beginPath(); c.ellipse(cx, cy, 15, 11, 0, 0, Math.PI * 2); c.fill();
  circ(c, cx + 13, cy - 9, 8, '#1d1830');
  tri(c, cx + 7, cy - 15, cx + 11, cy - 22, cx + 13, cy - 14, '#1d1830');
  tri(c, cx + 15, cy - 15, cx + 20, cy - 21, cx + 21, cy - 13, '#1d1830');
  c.strokeStyle = '#1d1830'; c.lineWidth = 4; c.lineCap = 'round';
  c.beginPath(); c.moveTo(cx - 14, cy + 4);
  if (d.has('cat')) c.quadraticCurveTo(cx - 30, cy - 2, cx - 26, cy - 18);
  else c.quadraticCurveTo(cx - 28, cy + 8, cx - 34, cy - 4);
  c.stroke();
}

// ---------------------------------------------------------------- market
function paintMarket(c, d) {
  const sky = c.createLinearGradient(0, 0, 0, 300);
  sky.addColorStop(0, '#7ec8e3'); sky.addColorStop(1, '#fdf0c8');
  c.fillStyle = sky; c.fillRect(0, 0, PW, 320);
  circ(c, 84, 70, 34, '#ffd94d');
  circ(c, 84, 70, 44, 'rgba(255,217,77,.25)');
  cloud(c, 250, 66, 1, 'rgba(255,255,255,.95)');
  cloud(c, 452, 100, .85, 'rgba(255,255,255,.9)');
  bird(c, 360, 60, .9, '#3a5a78');
  if (!d.has('bird2')) bird(c, 410, 88, .7, '#3a5a78');

  // houses behind
  const houses = [[8, 168, 104, '#f2c48d', '#b5533c'], [128, 150, 96, '#f7e3b8', '#8a5a3b'],
    [356, 158, 100, '#f2b8a0', '#a03c50'], [466, 176, 90, '#cfe3b8', '#5e7d4a']];
  for (const [x, y, w, wall, roof] of houses) {
    c.fillStyle = wall; c.fillRect(x, y, w, 150);
    tri(c, x - 8, y, x + w + 8, y, x + w / 2, y - 44, roof);
    windowLit(c, x + 14, y + 26, 24, 30, false);
    windowLit(c, x + w - 38, y + 26, 24, 30, false);
  }
  // round attic window (diff: becomes square / dark)
  if (d.has('attic')) { c.fillStyle = '#33415e'; c.fillRect(164, 122, 26, 26); }
  else { circ(c, 177, 135, 14, '#ffd97a'); c.strokeStyle = '#8a5a3b'; c.lineWidth = 3;
    c.beginPath(); c.arc(177, 135, 14, 0, Math.PI * 2); c.stroke(); }

  // ground
  c.fillStyle = '#e8d9ae'; c.fillRect(0, 318, PW, PH - 318);
  c.fillStyle = '#dcc491';
  for (let i = 0; i < 9; i++) c.fillRect(0, 340 + i * 19, PW, 3);

  // left stall — fruit
  stall(c, 36, 268, 196, '#c93b2e', '#f7ead2');
  const fruits = ['#e2483d', '#f28c28', '#ffd94d', '#7ab648', '#e2483d', '#f28c28'];
  for (let row = 0; row < 2; row++)
    for (let i = 0; i < 6; i++) {
      const fx = 62 + i * 28, fy = 356 + row * 26;
      const col = (d.has('fruit') && row === 0 && i === 3) ? '#7a4a9e' : fruits[(i + row) % 6];
      circ(c, fx, fy, 12, col);
      c.strokeStyle = '#4a6e2e'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(fx, fy - 11); c.quadraticCurveTo(fx + 5, fy - 17, fx + 10, fy - 15); c.stroke();
    }
  c.fillStyle = '#9a6a38'; c.fillRect(48, 392, 172, 14);
  // price sign (diff: number of stars)
  c.fillStyle = '#fff8e6'; rr(c, 96, 282, 76, 34, 5); c.fill();
  c.strokeStyle = '#8a5a3b'; c.lineWidth = 2; rr(c, 96, 282, 76, 34, 5); c.stroke();
  const stars = d.has('sign') ? 2 : 3;
  for (let i = 0; i < stars; i++) star(c, 116 + i * 20, 299, 8, '#f2a65a');

  // right stall — pottery & lanterns
  stall(c, 328, 268, 196, '#2e7d8c', '#f7ead2');
  const pots = ['#b5533c', '#2e7d8c', '#d9a441', '#7a4a9e'];
  for (let i = 0; i < 4; i++) {
    const px = 362 + i * 44, py = 372;
    if (d.has('pot') && i === 1) continue;
    c.fillStyle = pots[i];
    c.beginPath(); c.ellipse(px, py, 16, 20, 0, 0, Math.PI * 2); c.fill();
    c.fillRect(px - 8, py - 28, 16, 10);
    c.strokeStyle = 'rgba(255,255,255,.65)'; c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(px - 14, py - 2); c.lineTo(px + 14, py - 2); c.stroke();
  }
  c.fillStyle = '#9a6a38'; c.fillRect(340, 392, 172, 14);
  lantern(c, 352, 300, .8, '#ffb347', false);
  lantern(c, 500, 300, .8, d.has('lantern2') ? '#7ab648' : '#ff6b5c', false);

  // bunting between stalls (diff: one flag colour)
  c.strokeStyle = 'rgba(90,60,40,.8)'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(232, 252); c.quadraticCurveTo(280, 282, 328, 252); c.stroke();
  const flagCols = ['#c93b2e', '#ffd94d', '#2e7d8c', '#f28c28', '#7ab648'];
  for (let i = 0; i < 5; i++) {
    const t = (i + .5) / 5;
    const fx = 232 + 96 * t, fy = 252 + 30 * 2 * t * (1 - t) + 2;
    const col = (d.has('bunting') && i === 2) ? '#7a4a9e' : flagCols[i];
    tri(c, fx - 9, fy, fx + 9, fy, fx, fy + 20, col);
  }

  // cat under left stall + basket (diff: fish in basket)
  c.fillStyle = '#c98a4b';
  c.beginPath(); c.ellipse(120, 452, 26, 15, 0, 0, Math.PI * 2); c.fill();
  circ(c, 146, 440, 12, '#c98a4b');
  tri(c, 138, 432, 141, 420, 146, 431, '#c98a4b');
  tri(c, 149, 431, 155, 421, 157, 433, '#c98a4b');
  c.strokeStyle = '#8a5a2e'; c.lineWidth = 3;
  for (const dx of [-14, -4, 6]) { c.beginPath(); c.moveTo(120 + dx, 440); c.lineTo(120 + dx, 456); c.stroke(); }
  c.fillStyle = '#9a6a38';
  c.beginPath(); c.moveTo(408, 446); c.lineTo(468, 446); c.lineTo(458, 476); c.lineTo(418, 476);
  c.closePath(); c.fill();
  c.strokeStyle = '#6e4a24'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(412, 458); c.lineTo(464, 458); c.stroke();
  if (!d.has('basket')) {
    c.fillStyle = '#7ec8e3';
    c.beginPath(); c.ellipse(438, 442, 18, 8, -.4, 0, Math.PI * 2); c.fill();
    tri(c, 420, 436, 408, 428, 412, 444, '#5aa8c8');
    circ(c, 450, 438, 2.6, '#1d2a3a');
  }
  // flowers foreground (diff: one flower colour)
  const flowers = [[40, 482], [196, 486], [292, 480], [520, 484], [330, 488]];
  flowers.forEach(([x, y], i) => {
    c.strokeStyle = '#4a7d3a'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(x, y + 14); c.lineTo(x, y); c.stroke();
    const petal = (d.has('flower') && i === 2) ? '#7a4a9e' : '#e2487d';
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      circ(c, x + Math.cos(a) * 7, y + Math.sin(a) * 7, 6, petal);
    }
    circ(c, x, y, 5, '#ffd94d');
  });
}
function stall(c, x, y, w, stripe, cloth) {
  c.fillStyle = '#7a4a26';
  c.fillRect(x + 6, y + 30, 8, 128); c.fillRect(x + w - 14, y + 30, 8, 128);
  for (let i = 0; i < 7; i++) {
    c.fillStyle = i % 2 ? cloth : stripe;
    const sx = x - 6 + (i * (w + 12)) / 7;
    c.beginPath();
    c.moveTo(sx, y + 34); c.lineTo(sx + (w + 12) / 7, y + 34);
    c.lineTo(sx + (w + 12) / 7 - 8, y - 16); c.lineTo(sx + 8, y - 16);
    c.closePath(); c.fill();
    circ(c, sx + (w + 12) / 14, y + 36, (w + 12) / 14, i % 2 ? cloth : stripe);
  }
  c.fillStyle = '#a8763e'; c.fillRect(x, y + 128, w, 12);
}

// ---------------------------------------------------------------- village
function paintVillage(c, d) {
  const sky = c.createLinearGradient(0, 0, 0, 320);
  sky.addColorStop(0, '#131a3a'); sky.addColorStop(1, '#3a3a6e');
  c.fillStyle = sky; c.fillRect(0, 0, PW, PH);
  circ(c, 92, 74, 30, '#f7e8b0');
  circ(c, 108, 64, 26, '#1a2048');
  const starPts = [[200, 44], [300, 70], [410, 40], [500, 84], [250, 120], [460, 140], [160, 150], [350, 110]];
  starPts.forEach(([x, y], i) => {
    if (d.has('star') && i === 3) return;
    star(c, x, y, 6, 'rgba(255,240,200,.95)');
  });
  // aurora ribbons (diff: extra ribbon)
  const ribbon = (off, col) => {
    c.strokeStyle = col; c.lineWidth = 17; c.lineCap = 'round';
    c.beginPath(); c.moveTo(150, 108 + off);
    c.bezierCurveTo(280, 60 + off, 380, 130 + off, 545, 74 + off); c.stroke();
  };
  ribbon(0, 'rgba(94,234,180,.30)');
  ribbon(26, 'rgba(120,180,255,.22)');
  if (d.has('aurora')) ribbon(52, 'rgba(255,150,210,.25)');

  // mountains
  const mtn = (pts, fill) => {
    c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
    for (const [x, y] of pts.slice(1)) c.lineTo(x, y);
    c.closePath(); c.fillStyle = fill; c.fill();
  };
  mtn([[0, 330], [110, 190], [215, 330]], '#2c3464');
  mtn([[150, 330], [300, 160], [450, 330]], '#343e74');
  mtn([[380, 330], [490, 215], [560, 330]], '#2c3464');
  // snow caps (diff: one cap missing)
  tri(c, 88, 218, 132, 218, 110, 190, '#eef2ff');
  tri(c, 272, 194, 328, 194, 300, 160, '#eef2ff');
  if (!d.has('snow')) tri(c, 470, 238, 510, 238, 490, 215, '#eef2ff');

  // snow ground
  c.fillStyle = '#dfe8fa'; c.fillRect(0, 330, PW, PH - 330);
  c.fillStyle = '#cdd9f2';
  c.beginPath(); c.ellipse(120, 420, 150, 26, 0, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.ellipse(450, 462, 170, 30, 0, 0, Math.PI * 2); c.fill();

  // pine trees (diff: one tree gains baubles)
  const pine = (x, y, s, baubles) => {
    c.fillStyle = '#5a3a22'; c.fillRect(x - 4 * s, y - 16 * s, 8 * s, 18 * s);
    for (let i = 0; i < 3; i++) {
      const w = (46 - i * 11) * s, ty = y - 14 * s - i * 30 * s;
      tri(c, x - w / 2, ty, x + w / 2, ty, x, ty - 42 * s, i % 2 ? '#2e6e4e' : '#35805a');
    }
    tri(c, x - 12 * s, y - 96 * s, x + 12 * s, y - 96 * s, x, y - 118 * s, '#eef2ff');
    if (baubles) {
      const cols = ['#e2483d', '#ffd94d', '#7ec8e3', '#ff8ac2', '#ffd94d', '#e2483d'];
      [[-12, -40], [10, -52], [-6, -68], [13, -80], [-14, -84], [2, -96]].forEach(([dx, dy], i) =>
        circ(c, x + dx * s, y + dy * s, 4.4 * s, cols[i]));
      star(c, x, y - 122 * s, 8 * s, '#ffd94d');
    }
  };
  pine(52, 420, 1.05, false);
  pine(508, 428, 1.15, d.has('pine'));
  pine(448, 402, .8, false);
  pine(112, 396, .72, false);

  // cabin (diff: chimney smoke / window dark / door wreath)
  const hx = 196, hy = 318;
  c.fillStyle = '#7a4a2e'; c.fillRect(hx, hy, 168, 104);
  c.strokeStyle = 'rgba(60,34,18,.55)'; c.lineWidth = 2;
  for (let i = 1; i < 5; i++) { c.beginPath(); c.moveTo(hx, hy + i * 21); c.lineTo(hx + 168, hy + i * 21); c.stroke(); }
  tri(c, hx - 18, hy + 6, hx + 186, hy + 6, hx + 84, hy - 66, '#5a3a22');
  tri(c, hx - 18, hy + 6, hx + 186, hy + 6, hx + 84, hy - 66, 'rgba(238,242,255,.0)');
  c.strokeStyle = '#eef2ff'; c.lineWidth = 9; c.lineCap = 'round';
  c.beginPath(); c.moveTo(hx - 12, hy + 2); c.lineTo(hx + 84, hy - 62); c.lineTo(hx + 180, hy + 2); c.stroke();
  c.fillStyle = '#8a8a96'; c.fillRect(hx + 124, hy - 62, 22, 44);
  if (!d.has('smoke')) {
    c.fillStyle = 'rgba(230,236,250,.85)';
    circ(c, hx + 138, hy - 78, 10); circ(c, hx + 150, hy - 96, 13); circ(c, hx + 166, hy - 116, 16);
  }
  windowLit(c, hx + 20, hy + 30, 34, 38, true);
  windowLit(c, hx + 114, hy + 30, 34, 38, !d.has('window'));
  // door + wreath (diff: wreath appears)
  c.fillStyle = '#4a2c18'; rr(c, hx + 66, hy + 42, 36, 62, 4); c.fill();
  circ(c, hx + 94, hy + 74, 3.4, '#ffd94d');
  if (d.has('wreath')) {
    c.strokeStyle = '#2e7d4e'; c.lineWidth = 7;
    c.beginPath(); c.arc(hx + 84, hy + 58, 11, 0, Math.PI * 2); c.stroke();
    circ(c, hx + 84, hy + 47, 3.4, '#e2483d'); circ(c, hx + 74, hy + 64, 3.4, '#e2483d');
    circ(c, hx + 94, hy + 64, 3.4, '#ffd94d');
  }
  lantern(c, hx - 26, hy + 44, .9, '#ffb347', true);
  c.strokeStyle = '#3a2418'; c.lineWidth = 4;
  c.beginPath(); c.moveTo(hx - 26, hy + 96); c.lineTo(hx - 26, hy + 16); c.stroke();

  // snowman (diff: scarf colour / carrot direction)
  const mx = 420, my = 452;
  circ(c, mx, my, 30, '#f4f8ff');
  circ(c, mx, my - 44, 21, '#f4f8ff');
  circ(c, mx - 7, my - 50, 3, '#1d2438'); circ(c, mx + 7, my - 50, 3, '#1d2438');
  if (d.has('carrot')) tri(c, mx - 2, my - 44, mx - 2, my - 38, mx - 24, my - 41, '#f28c28');
  else tri(c, mx + 2, my - 44, mx + 2, my - 38, mx + 24, my - 41, '#f28c28');
  c.fillStyle = d.has('scarf') ? '#2e7d8c' : '#c93b2e';
  rr(c, mx - 20, my - 30, 40, 11, 5); c.fill();
  c.fillRect(mx + 8, my - 22, 11, 26);
  circ(c, mx, my + 2, 3.6, '#1d2438'); circ(c, mx, my + 16, 3.6, '#1d2438');
  c.strokeStyle = '#6e4a24'; c.lineWidth = 4; c.lineCap = 'round';
  c.beginPath(); c.moveTo(mx - 26, my - 8); c.lineTo(mx - 52, my - 34); c.stroke();
  c.beginPath(); c.moveTo(mx + 26, my - 8); c.lineTo(mx + 50, my - 30); c.stroke();
  c.fillStyle = '#2c3464'; c.fillRect(mx - 16, my - 72, 32, 6); c.fillRect(mx - 11, my - 92, 22, 21);

  // sled (diff: present on sled)
  c.strokeStyle = '#8a4f2c'; c.lineWidth = 5; c.lineCap = 'round';
  c.beginPath(); c.moveTo(64, 478); c.lineTo(150, 478); c.quadraticCurveTo(168, 478, 166, 462); c.stroke();
  c.fillStyle = '#b5533c'; c.fillRect(76, 458, 66, 9);
  c.fillRect(84, 467, 7, 11); c.fillRect(128, 467, 7, 11);
  if (d.has('sled')) {
    c.fillStyle = '#2e7d8c'; c.fillRect(94, 428, 34, 30);
    c.fillStyle = '#ffd94d'; c.fillRect(107, 428, 8, 30); c.fillRect(94, 440, 34, 8);
  }
  // footprints
  c.fillStyle = 'rgba(150,170,215,.8)';
  for (const [x, y] of [[300, 452], [322, 464], [346, 454], [368, 466]])
    { c.beginPath(); c.ellipse(x, y, 7, 4, .5, 0, Math.PI * 2); c.fill(); }
}

export const LEVELS = [
  {
    name: 'Lantern Harbour', time: 150, paint: paintHarbour,
    diffs: [
      { id: 'moon', x: 478, y: 66, r: 36, label: 'The moon crescent flipped' },
      { id: 'bird', x: 160, y: 150, r: 26, label: 'A bird flew away' },
      { id: 'lighthouse', x: 66, y: 256, r: 30, label: 'Lighthouse stripe changed colour' },
      { id: 'sail', x: 330, y: 304, r: 30, label: 'The sail emblem changed' },
      { id: 'flag', x: 315, y: 246, r: 26, label: 'The flag changed colour' },
      { id: 'boatlantern', x: 162, y: 390, r: 30, label: 'The little boat lost its lantern' },
      { id: 'crate', x: 470, y: 421, r: 28, label: 'A star appeared on the crate' },
      { id: 'cat', x: 508, y: 414, r: 30, label: "The cat's tail curled up" },
    ],
  },
  {
    name: 'Garden Market', time: 150, paint: paintMarket,
    diffs: [
      { id: 'bird2', x: 410, y: 88, r: 24, label: 'A bird flew away' },
      { id: 'attic', x: 177, y: 135, r: 28, label: 'The round window turned square' },
      { id: 'fruit', x: 146, y: 356, r: 26, label: 'One fruit turned purple' },
      { id: 'sign', x: 134, y: 299, r: 32, label: 'The sign lost a star' },
      { id: 'pot', x: 406, y: 368, r: 34, label: 'A pot vanished from the stall' },
      { id: 'lantern2', x: 500, y: 300, r: 30, label: 'A lantern changed colour' },
      { id: 'bunting', x: 280, y: 278, r: 26, label: 'One bunting flag changed colour' },
      { id: 'basket', x: 438, y: 442, r: 34, label: 'The fish left the basket' },
      { id: 'flower', x: 292, y: 480, r: 26, label: 'One flower turned purple' },
    ],
  },
  {
    name: 'Aurora Village', time: 170, paint: paintVillage,
    diffs: [
      { id: 'star', x: 500, y: 84, r: 24, label: 'A star went out' },
      { id: 'aurora', x: 400, y: 150, r: 40, label: 'A pink aurora ribbon appeared' },
      { id: 'snow', x: 490, y: 228, r: 30, label: 'A snow cap melted' },
      { id: 'pine', x: 508, y: 350, r: 44, label: 'The pine got decorated' },
      { id: 'smoke', x: 346, y: 212, r: 36, label: 'The chimney smoke stopped' },
      { id: 'window', x: 327, y: 367, r: 32, label: 'A cabin window went dark' },
      { id: 'wreath', x: 280, y: 376, r: 28, label: 'A wreath appeared on the door' },
      { id: 'carrot', x: 420, y: 407, r: 28, label: "The snowman's nose flipped" },
      { id: 'scarf', x: 420, y: 428, r: 30, label: "The snowman's scarf changed colour" },
      { id: 'sled', x: 111, y: 443, r: 34, label: 'A present appeared on the sled' },
    ],
  },
];
