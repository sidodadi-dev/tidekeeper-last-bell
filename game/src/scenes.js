// Tidekeeper — procedural painting: all three scenes, Mira, particles and hotspot
// highlights are drawn in code on one canvas. No image files, no network.

const W = 1280;
const H = 720;

export const GROUND_Y = { harbor: 600, tower: 620, workshop: 620 };

// Sky palettes as the tide-clock advances: dusk -> night -> dawn.
const SKY = {
  dusk: ['#2e1e4f', '#7a3b5e', '#e07a4a', '#f7b267'],
  night: ['#060a1c', '#0d1533', '#1b2a52', '#2c3f6e'],
  dawn: ['#1d2b52', '#c96a5a', '#f2a65e', '#ffe9a8'],
};

function skyGradient(ctx, phase) {
  const c = SKY[phase];
  const g = ctx.createLinearGradient(0, 0, 0, 460);
  g.addColorStop(0, c[0]);
  g.addColorStop(0.55, c[1]);
  g.addColorStop(0.85, c[2]);
  g.addColorStop(1, c[3]);
  return g;
}

function sunOrMoon(ctx, phase, t) {
  if (phase === 'dawn') {
    ctx.save();
    ctx.fillStyle = '#fff3c4';
    ctx.shadowColor = '#ffd97a';
    ctx.shadowBlur = 60;
    ctx.beginPath();
    ctx.arc(1050, 150 + Math.sin(t * 0.0002) * 4, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (phase === 'dusk') {
    ctx.save();
    ctx.fillStyle = '#ff9e57';
    ctx.shadowColor = '#ff7a3c';
    ctx.shadowBlur = 70;
    ctx.beginPath();
    ctx.arc(240, 300, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else {
    ctx.save();
    ctx.fillStyle = '#e8ecff';
    ctx.shadowColor = '#aab6ff';
    ctx.shadowBlur = 30;
    ctx.beginPath();
    ctx.arc(1050, 120, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0d1533';
    ctx.beginPath();
    ctx.arc(1062, 112, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    for (let i = 0; i < 40; i++) {
      const x = (i * 137) % W;
      const y = (i * 89) % 260;
      ctx.globalAlpha = 0.3 + ((i * 7) % 10) / 18;
      ctx.fillRect(x, y, 2, 2);
    }
    ctx.globalAlpha = 1;
  }
}

function sea(ctx, phase, t, yTop, yBottom) {
  const base = phase === 'dawn' ? '#3d6a8a' : phase === 'night' ? '#0e1e3a' : '#4a3a6e';
  const g = ctx.createLinearGradient(0, yTop, 0, yBottom);
  g.addColorStop(0, base);
  g.addColorStop(1, '#0a1226');
  ctx.fillStyle = g;
  ctx.fillRect(0, yTop, W, yBottom - yTop);
  // Animated wave lines.
  ctx.strokeStyle = phase === 'night' ? 'rgba(150,180,255,0.25)' : 'rgba(255,220,170,0.35)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 4; row++) {
    const y = yTop + 18 + row * ((yBottom - yTop - 30) / 4);
    ctx.beginPath();
    for (let x = 0; x <= W; x += 16) {
      const yy = y + Math.sin(x * 0.02 + t * 0.0016 + row * 1.7) * 4;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // Sun/moon glitter path on the water.
  ctx.fillStyle = phase === 'night' ? 'rgba(200,210,255,0.18)' : 'rgba(255,190,110,0.28)';
  for (let i = 0; i < 14; i++) {
    const x = 1050 + Math.sin(i * 2.3 + t * 0.001) * (18 + i * 6);
    const y = yTop + 8 + i * ((yBottom - yTop) / 15);
    ctx.fillRect(x, y, 26 - i, 3);
  }
}

function plankPier(ctx, t) {
  ctx.fillStyle = '#5d4126';
  ctx.fillRect(0, 520, W, 120);
  ctx.fillStyle = '#6d4e2e';
  for (let x = 0; x < W; x += 64) {
    ctx.fillRect(x, 520, 60, 120);
    ctx.strokeStyle = '#3d2a16';
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 1, 521, 60, 118);
  }
  ctx.fillStyle = '#4a3319';
  ctx.fillRect(0, 520, W, 8);
  // Rope posts along the pier.
  ctx.fillStyle = '#3d2a16';
  for (const x of [120, 420, 900, 1180]) {
    ctx.fillRect(x, 470, 12, 52);
    ctx.beginPath();
    ctx.arc(x + 6, 468, 9, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#8a6a3f';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(120, 470);
  ctx.quadraticCurveTo(270, 500 + Math.sin(t * 0.001) * 3, 420, 470);
  ctx.moveTo(900, 470);
  ctx.quadraticCurveTo(1040, 500 + Math.cos(t * 0.001) * 3, 1180, 470);
  ctx.stroke();
}

function drawGear(ctx, x, y, r, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const a2 = a + Math.PI / 8;
    ctx.moveTo(Math.cos(a) * r * 0.72, Math.sin(a) * r * 0.72);
    ctx.lineTo(Math.cos(a) * r * 1.05, Math.sin(a) * r * 1.05);
    ctx.lineTo(Math.cos(a2) * r * 1.05, Math.sin(a2) * r * 1.05);
    ctx.lineTo(Math.cos(a2) * r * 0.72, Math.sin(a2) * r * 0.72);
  }
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.78, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2c2113';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawMira(ctx, state, t) {
  const m = state.mira;
  const bob = m.walking ? Math.abs(Math.sin(t * 0.012)) * 4 : Math.sin(t * 0.002) * 1.5;
  const x = m.x;
  const y = GROUND_Y[state.scene] - bob;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(m.facing, 1);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 4, 26, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Cloak (teal, readable silhouette).
  ctx.fillStyle = '#2e7f7a';
  ctx.beginPath();
  ctx.moveTo(-16, -58);
  ctx.quadraticCurveTo(-22, -20, -18, 0);
  ctx.lineTo(18, 0);
  ctx.quadraticCurveTo(22, -20, 16, -58);
  ctx.quadraticCurveTo(0, -66, -16, -58);
  ctx.fill();
  ctx.fillStyle = '#ffd97a';
  ctx.fillRect(-16, -34, 32, 3);
  // Head, hair bun, scarf.
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(2, -72, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a2c17';
  ctx.beginPath();
  ctx.arc(0, -76, 12, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-8, -84, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c94f3d';
  ctx.fillRect(-12, -62, 28, 5);
  // Lantern in hand, glowing.
  ctx.fillStyle = '#3a2a12';
  ctx.fillRect(18, -44, 4, 14);
  ctx.save();
  ctx.fillStyle = state.flags.lanternLit ? '#ffe9a8' : '#ffca6a';
  ctx.shadowColor = '#ffca6a';
  ctx.shadowBlur = state.flags.lanternLit ? 26 : 12;
  ctx.beginPath();
  ctx.arc(20, -26, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Walking legs.
  if (m.walking) {
    ctx.strokeStyle = '#1e4f4c';
    ctx.lineWidth = 5;
    const swing = Math.sin(t * 0.02) * 8;
    ctx.beginPath();
    ctx.moveTo(-6, -2);
    ctx.lineTo(-6 + swing, 2);
    ctx.moveTo(6, -2);
    ctx.lineTo(6 - swing, 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawTomas(ctx, t) {
  const x = 430;
  const y = 600;
  const bob = Math.sin(t * 0.0016) * 1.5;
  ctx.save();
  ctx.translate(x, y - bob);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 4, 30, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Old fisherman: bulky coat, white beard, cap, pipe.
  ctx.fillStyle = '#5a4632';
  ctx.beginPath();
  ctx.moveTo(-22, -78);
  ctx.quadraticCurveTo(-30, -20, -24, 0);
  ctx.lineTo(24, 0);
  ctx.quadraticCurveTo(30, -20, 22, -78);
  ctx.quadraticCurveTo(0, -88, -22, -78);
  ctx.fill();
  ctx.fillStyle = '#e8e0cc';
  ctx.beginPath();
  ctx.arc(0, -92, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e0cc';
  ctx.beginPath();
  ctx.moveTo(-10, -88);
  ctx.quadraticCurveTo(0, -66, 10, -88);
  ctx.quadraticCurveTo(0, -80, -10, -88);
  ctx.fill();
  ctx.fillStyle = '#3d5a3a';
  ctx.beginPath();
  ctx.arc(0, -102, 14, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-15, -104, 30, 5);
  // Fishing rod leaning on his shoulder.
  ctx.strokeStyle = '#7a5a30';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(26, -80);
  ctx.lineTo(52, -150);
  ctx.stroke();
  ctx.restore();
}

// ---------------------------------------------------------------- scenes

function paintHarbor(ctx, state, t) {
  ctx.fillStyle = skyGradient(ctx, state.phase);
  ctx.fillRect(0, 0, W, 460);
  sunOrMoon(ctx, state.phase, t);
  // Distant rooftops and the clock tower silhouette.
  ctx.fillStyle = state.phase === 'night' ? '#0a0f24' : '#3a2340';
  ctx.beginPath();
  ctx.moveTo(0, 380);
  for (let x = 0; x < W; x += 90) {
    ctx.lineTo(x + 20, 330 - ((x * 7) % 40));
    ctx.lineTo(x + 45, 380);
  }
  ctx.lineTo(W, 380);
  ctx.lineTo(W, 460);
  ctx.lineTo(0, 460);
  ctx.fill();
  // Clock tower silhouette with a lit face.
  ctx.fillStyle = '#241a30';
  ctx.fillRect(1160, 130, 84, 330);
  ctx.fillStyle = '#2e2240';
  ctx.beginPath();
  ctx.moveTo(1152, 130);
  ctx.lineTo(1202, 84);
  ctx.lineTo(1252, 130);
  ctx.closePath();
  ctx.fill();
  ctx.save();
  ctx.fillStyle = state.flags.mechanismFixed ? '#ffe9a8' : '#8a7a5a';
  ctx.shadowColor = '#ffd97a';
  ctx.shadowBlur = state.flags.mechanismFixed ? 22 : 0;
  ctx.beginPath();
  ctx.arc(1202, 190, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#241a30';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(1202, 190);
  ctx.lineTo(1202, 172);
  ctx.moveTo(1202, 190);
  ctx.lineTo(1216, 196);
  ctx.stroke();
  // Workshop building (right) with a door and sign.
  ctx.fillStyle = '#4b3626';
  ctx.fillRect(950, 300, 180, 160);
  ctx.fillStyle = '#33241a';
  ctx.beginPath();
  ctx.moveTo(940, 300);
  ctx.lineTo(1040, 250);
  ctx.lineTo(1140, 300);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = state.flags.workshopOpen ? '#ffd97a' : '#2c1e12';
  ctx.fillRect(1000, 360, 80, 100);
  ctx.strokeStyle = '#7a5a30';
  ctx.lineWidth = 4;
  ctx.strokeRect(1000, 360, 80, 100);
  ctx.fillStyle = '#e8d9b0';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('BENGKEL', 1040, 318);
  // Windows glowing warm.
  ctx.fillStyle = '#ffca6a';
  ctx.fillRect(968, 330, 24, 28);
  ctx.fillRect(1090, 330, 24, 28);
  sea(ctx, state.phase, t, 380, 520);
  plankPier(ctx, t);
  // Fisherman's chest, left on the pier.
  ctx.save();
  ctx.translate(200, 540);
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(-55, -28, 110, 46);
  ctx.fillStyle = '#54341a';
  ctx.beginPath();
  ctx.ellipse(0, -28, 55, 18, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#c9a227';
  ctx.fillRect(-8, -30, 16, 50);
  ctx.fillRect(-55, -28, 110, 4);
  ctx.fillStyle = state.flags.chestOpened ? '#8a6a3f' : '#e8c96a';
  ctx.fillRect(-7, -14, 14, 14);
  ctx.restore();
  // Harbor lantern post.
  ctx.save();
  ctx.translate(70, 470);
  ctx.fillStyle = '#2c2113';
  ctx.fillRect(-4, 0, 8, 130);
  ctx.fillStyle = state.flags.lanternLit ? '#ffe9a8' : '#ffca6a';
  ctx.shadowColor = '#ffca6a';
  ctx.shadowBlur = state.flags.lanternLit ? 30 : 14;
  ctx.beginPath();
  ctx.arc(0, -8, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Pier edge: the spot where the bell rope sank, with a rope coil.
  ctx.save();
  ctx.translate(700, 560);
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, 22, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 13, 0, Math.PI * 2);
  ctx.stroke();
  if (!state.flags.bellRopeFished) {
    ctx.fillStyle = 'rgba(255,220,140,0.85)';
    ctx.beginPath();
    ctx.arc(26, 26, 4 + Math.sin(t * 0.004) * 1.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  drawTomas(ctx, t);
  drawMira(ctx, state, t);
}

function paintTower(ctx, state, t) {
  // Stone interior.
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#2a2438');
  g.addColorStop(1, '#171222');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let y = 60; y < H; y += 70) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  for (let x = 0; x < W; x += 110) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  // Window with the sky outside.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(1060, 180);
  ctx.lineTo(1120, 140);
  ctx.lineTo(1180, 180);
  ctx.lineTo(1180, 330);
  ctx.lineTo(1060, 330);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = skyGradient(ctx, state.phase);
  ctx.fillRect(1060, 130, 140, 210);
  ctx.restore();
  ctx.strokeStyle = '#4a3a5e';
  ctx.lineWidth = 6;
  ctx.strokeRect(1060, 170, 120, 160);
  ctx.beginPath();
  ctx.moveTo(1120, 170);
  ctx.lineTo(1120, 330);
  ctx.moveTo(1060, 250);
  ctx.lineTo(1180, 250);
  ctx.stroke();
  // Big clock face.
  ctx.save();
  ctx.translate(400, 240);
  ctx.fillStyle = '#e8d9b0';
  ctx.shadowColor = '#000';
  ctx.shadowBlur = 20;
  ctx.beginPath();
  ctx.arc(0, 0, 130, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#3a2a12';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(400, 240, 130, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.fillStyle = '#3a2a12';
    ctx.beginPath();
    ctx.arc(400 + Math.cos(a) * 112, 240 + Math.sin(a) * 112, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  const minute = state.flags.mechanismFixed ? (t * 0.00002) % (Math.PI * 2) : 0.9;
  ctx.strokeStyle = '#241a10';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(400, 240);
  ctx.lineTo(400 + Math.cos(minute - Math.PI / 2) * 95, 240 + Math.sin(minute - Math.PI / 2) * 95);
  ctx.stroke();
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(400, 240);
  ctx.lineTo(400 + Math.cos(-1.1) * 60, 240 + Math.sin(-1.1) * 60);
  ctx.stroke();
  // Clockwork gears below the face.
  const spin = state.flags.mechanismFixed ? t * 0.0009 : 0;
  drawGear(ctx, 330, 470, 52, spin, '#8a7a4a');
  drawGear(ctx, 440, 500, 40, -spin * 1.3, '#6b5a35');
  drawGear(ctx, 520, 450, 30, spin * 1.7, state.flags.mechanismFixed ? '#c9a227' : '#4a3a28');
  if (!state.flags.mechanismFixed) {
    ctx.fillStyle = '#c94f3d';
    ctx.font = 'bold 18px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('MACET — satu roda gigi hilang', 420, 580);
  }
  // The great bell, hanging top-right, swinging after it rings.
  const swing = state.flags.bellRung ? Math.sin(t * 0.002) * 0.22 * Math.exp(-t * 0.00004) : 0;
  ctx.save();
  ctx.translate(880, 60);
  ctx.rotate(swing);
  ctx.strokeStyle = '#3a2a12';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 40);
  ctx.stroke();
  const bellGrad = ctx.createLinearGradient(-70, 40, 70, 220);
  bellGrad.addColorStop(0, '#e8c96a');
  bellGrad.addColorStop(0.5, '#a8822e');
  bellGrad.addColorStop(1, '#6b5218');
  ctx.fillStyle = bellGrad;
  ctx.beginPath();
  ctx.moveTo(-30, 44);
  ctx.quadraticCurveTo(-30, 16, 0, 12);
  ctx.quadraticCurveTo(30, 16, 30, 44);
  ctx.bezierCurveTo(44, 100, 62, 150, 78, 192);
  ctx.quadraticCurveTo(0, 210, -78, 192);
  ctx.bezierCurveTo(-62, 150, -44, 100, -30, 44);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#6b5218';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.ellipse(0, 172, 66, 8, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#8a6a20';
  ctx.beginPath();
  ctx.ellipse(0, 198, 82, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,240,190,0.5)';
  ctx.beginPath();
  ctx.ellipse(-38, 120, 10, 46, 0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2a12';
  ctx.beginPath();
  ctx.arc(0, 222, 10, 0, Math.PI * 2);
  ctx.fill();
  if (state.flags.bellRung) {
    ctx.strokeStyle = 'rgba(255,220,140,0.4)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 130, 100, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
  // Wall lantern.
  ctx.save();
  ctx.translate(150, 330);
  ctx.fillStyle = '#2c2113';
  ctx.fillRect(-4, -40, 8, 120);
  ctx.fillStyle = state.flags.lanternLit ? '#ffe9a8' : '#5a4a2a';
  ctx.shadowColor = '#ffca6a';
  ctx.shadowBlur = state.flags.lanternLit ? 34 : 0;
  ctx.beginPath();
  ctx.arc(0, -48, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Exit door back to the harbor.
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(60, 470, 110, 150);
  ctx.strokeStyle = '#7a5a30';
  ctx.lineWidth = 4;
  ctx.strokeRect(60, 470, 110, 150);
  ctx.fillStyle = '#e8d9b0';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('DERMAGA', 115, 452);
  drawMira(ctx, state, t);
}

function paintWorkshop(ctx, state, t) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#3a2a1c');
  g.addColorStop(1, '#1e150e');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // Wooden wall planks.
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 2;
  for (let y = 40; y < 480; y += 56) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  // Window with dusk light.
  ctx.save();
  ctx.beginPath();
  ctx.rect(140, 150, 170, 190);
  ctx.clip();
  ctx.fillStyle = skyGradient(ctx, state.phase);
  ctx.fillRect(140, 150, 170, 190);
  ctx.restore();
  ctx.strokeStyle = '#4a3a28';
  ctx.lineWidth = 8;
  ctx.strokeRect(140, 150, 170, 190);
  ctx.beginPath();
  ctx.moveTo(225, 150);
  ctx.lineTo(225, 340);
  ctx.moveTo(140, 245);
  ctx.lineTo(310, 245);
  ctx.stroke();
  // Shelves with jars and tools.
  ctx.fillStyle = '#4a3319';
  ctx.fillRect(420, 180, 420, 14);
  ctx.fillRect(420, 280, 420, 14);
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = ['#7a5a3a', '#5a6a4a', '#6a4a5a', '#4a5a6a', '#8a6a3f'][i];
    ctx.fillRect(440 + i * 78, 132, 44, 48);
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.fillRect(440 + i * 78, 132, 44, 10);
  }
  // Hanging hook on the wall (only while it is still there to take).
  if (!state.inventory.includes('hook') && !state.flags.ropeHooked) {
    ctx.save();
    ctx.translate(980, 300);
    ctx.fillStyle = '#4a3319';
    ctx.fillRect(-34, -64, 68, 110);
    ctx.strokeStyle = '#d8d8d8';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(0, 6, 18, Math.PI * 0.15, Math.PI * 1.35);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -12);
    ctx.lineTo(0, -34);
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = '#ffd97a';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('KAIT', 980, 380);
  }
  // Workbench.
  ctx.fillStyle = '#5d4126';
  ctx.fillRect(400, 440, 480, 26);
  ctx.fillStyle = '#4a3319';
  ctx.fillRect(420, 466, 18, 150);
  ctx.fillRect(842, 466, 18, 150);
  // Oil can on the bench.
  if (!state.inventory.includes('oilCan')) {
    ctx.save();
    ctx.translate(520, 420);
    ctx.fillStyle = '#a33327';
    ctx.fillRect(-22, -34, 44, 40);
    ctx.fillStyle = '#7a241b';
    ctx.fillRect(-22, -34, 44, 10);
    ctx.strokeStyle = '#c9a227';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(22, -26);
    ctx.lineTo(38, -44);
    ctx.stroke();
    ctx.restore();
  }
  // Rusty gear on the bench.
  if (!state.inventory.includes('rustyGear') && !state.flags.gearOiled) {
    drawGear(ctx, 700, 415, 34, 0.4, '#7a5a30');
  }
  // The note on the bench.
  if (!state.flags.noteRead) {
    ctx.save();
    ctx.translate(620, 428);
    ctx.rotate(-0.06);
    ctx.fillStyle = '#e8d9b0';
    ctx.fillRect(-30, -20, 60, 40);
    ctx.strokeStyle = '#3a2a12';
    ctx.lineWidth = 1;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(-22, -10 + i * 10);
      ctx.lineTo(22, -10 + i * 10);
      ctx.stroke();
    }
    ctx.restore();
  }
  // Door back to the harbor.
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(1100, 400, 120, 200);
  ctx.strokeStyle = '#7a5a30';
  ctx.lineWidth = 4;
  ctx.strokeRect(1100, 400, 120, 200);
  ctx.fillStyle = '#e8d9b0';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('DERMAGA', 1160, 384);
  drawMira(ctx, state, t);
}

// ---------------------------------------------------------------- hotspots

// Hotspot rectangles in canvas space (1280x720). `label` is the hover text.
export function hotspotsFor(scene, state) {
  if (scene === 'harbor') {
    return [
      { id: 'chest', x: 140, y: 490, w: 120, h: 90, label: state.flags.chestOpened ? 'Peti Nelayan (kosong)' : 'Peti Nelayan' },
      { id: 'tomas', x: 385, y: 440, w: 95, h: 165, label: 'Tomas — Nelayan Tua' },
      { id: 'pierEdge', x: 640, y: 520, w: 130, h: 80, label: 'Ujung Dermaga — air gelap' },
      { id: 'lantern', x: 45, y: 440, w: 55, h: 140, label: state.flags.lanternLit ? 'Lentera (menyala)' : 'Lentera (padam)' },
      { id: 'workshopDoor', x: 995, y: 355, w: 90, h: 110, label: state.flags.workshopOpen ? 'Bengkel — masuk' : 'Bengkel (terkunci)' },
      { id: 'towerDoor', x: 1160, y: 420, w: 85, h: 100, label: 'Menara Jam — masuk' },
    ];
  }
  if (scene === 'tower') {
    return [
      { id: 'clockwork', x: 270, y: 400, w: 300, h: 180, label: state.flags.mechanismFixed ? 'Mekanisme Jam (berdetak)' : 'Mekanisme Jam (macet)' },
      { id: 'bell', x: 800, y: 90, w: 170, h: 190, label: state.flags.bellRung ? 'Lonceng (berdentang)' : 'Lonceng Besar' },
      { id: 'lantern', x: 120, y: 270, w: 60, h: 130, label: state.flags.lanternLit ? 'Lentera Menara (menyala)' : 'Lentera Menara (padam)' },
      { id: 'window', x: 1055, y: 165, w: 130, h: 170, label: 'Jendela — lihat laut' },
      { id: 'harborExit', x: 55, y: 465, w: 120, h: 160, label: 'Keluar ke Dermaga' },
    ];
  }
  return [
    { id: 'oilCan', x: 490, y: 375, w: 70, h: 70, label: state.inventory.includes('oilCan') ? 'Kaleng Minyak (di tas)' : 'Kaleng Minyak' },
    { id: 'rustyGear', x: 665, y: 375, w: 75, h: 80, label: state.inventory.includes('rustyGear') ? 'Roda Gigi (di tas)' : 'Roda Gigi Berkarat' },
    { id: 'hook', x: 950, y: 240, w: 60, h: 100, label: state.inventory.includes('hook') ? 'Kait Besi (di tas)' : 'Kait Besi' },
    { id: 'note', x: 585, y: 400, w: 70, h: 55, label: 'Catatan di Meja' },
    { id: 'window', x: 135, y: 145, w: 180, h: 200, label: 'Jendela — lihat laut' },
    { id: 'harborExit', x: 1095, y: 395, w: 130, h: 210, label: 'Keluar ke Dermaga' },
  ];
}

export function paintScene(ctx, state, t) {
  ctx.clearRect(0, 0, W, H);
  if (state.scene === 'harbor') paintHarbor(ctx, state, t);
  else if (state.scene === 'tower') paintTower(ctx, state, t);
  else paintWorkshop(ctx, state, t);
  paintParticles(ctx, state, t);
}

export function spawnParticles(state, kind, x, y, n) {
  for (let i = 0; i < n; i++) {
    state.particles.push({
      kind,
      x: x + (Math.random() - 0.5) * 60,
      y: y + (Math.random() - 0.5) * 30,
      vx: (Math.random() - 0.5) * 1.6,
      vy: kind === 'splash' ? -1 - Math.random() * 2 : (Math.random() - 0.5) * 0.6,
      life: 1,
      size: 2 + Math.random() * 3,
    });
  }
}

function paintParticles(ctx, state, t) {
  // Ambient fireflies at night, dust motes indoors.
  if (state.phase === 'night' && state.scene === 'harbor') {
    ctx.fillStyle = 'rgba(255,230,150,0.8)';
    for (let i = 0; i < 12; i++) {
      const x = (i * 211 + Math.sin(t * 0.0006 + i) * 30) % W;
      const y = 380 + ((i * 53) % 180) + Math.cos(t * 0.0008 + i * 2) * 12;
      ctx.globalAlpha = 0.4 + 0.4 * Math.sin(t * 0.003 + i);
      ctx.beginPath();
      ctx.arc(x, y, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  state.particles = state.particles.filter((p) => p.life > 0);
  for (const p of state.particles) {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += p.kind === 'splash' ? 0.06 : 0;
    p.life -= 0.012;
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.fillStyle = p.kind === 'splash' ? '#9ecfff' : p.kind === 'spark' ? '#ffd97a' : '#ffffff';
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// Draw the hover highlight + label for one hotspot, and the idle sparkle markers.
export function paintHotspotOverlays(ctx, state, hovered) {
  const spots = hotspotsFor(state.scene, state);
  const t = performance.now();
  for (const s of spots) {
    const cx = s.x + s.w / 2;
    const cy = s.y + s.h / 2;
    // Idle sparkle so every hotspot reads as usable.
    ctx.save();
    ctx.fillStyle = 'rgba(255,217,122,0.9)';
    const r = 3 + Math.sin(t * 0.004 + s.x) * 1.2;
    ctx.beginPath();
    ctx.arc(cx, s.y - 8, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    if (hovered && hovered.id === s.id) {
      ctx.save();
      ctx.strokeStyle = '#ffd97a';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      ctx.shadowColor = '#ffd97a';
      ctx.shadowBlur = 12;
      ctx.strokeRect(s.x - 4, s.y - 4, s.w + 8, s.h + 8);
      ctx.restore();
      ctx.save();
      ctx.font = 'bold 16px Georgia, serif';
      const tw = ctx.measureText(s.label).width;
      const lx = Math.max(8, Math.min(W - tw - 24, cx - tw / 2));
      const ly = Math.max(50, s.y - 34);
      ctx.fillStyle = 'rgba(8,12,28,0.88)';
      ctx.fillRect(lx - 8, ly - 20, tw + 16, 28);
      ctx.strokeStyle = '#ffd97a';
      ctx.lineWidth = 1;
      ctx.strokeRect(lx - 8, ly - 20, tw + 16, 28);
      ctx.fillStyle = '#ffd97a';
      ctx.textAlign = 'left';
      ctx.fillText(s.label, lx, ly);
      ctx.restore();
    }
  }
}
