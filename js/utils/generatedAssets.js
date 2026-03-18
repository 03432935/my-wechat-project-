export function drawGeneratedBackground(ctx, width, height, palette) {
  const fallback = ['#f3e5ca', '#c9b08c', '#7a5b43'];
  const colors = Array.isArray(palette) ? palette : [];
  const safeColors = fallback.map((color, index) => {
    const raw = colors[index];
    return typeof raw === 'string' && raw.trim() ? raw : color;
  });

  const sky = ctx.createLinearGradient(0, 0, 0, height);
  try {
    sky.addColorStop(0, safeColors[0]);
    sky.addColorStop(0.5, safeColors[1]);
    sky.addColorStop(1, safeColors[2]);
  } catch (e) {
    sky.addColorStop(0, fallback[0]);
    sky.addColorStop(0.5, fallback[1]);
    sky.addColorStop(1, fallback[2]);
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  for (let i = 0; i < 6; i += 1) {
    const w = width * 0.2 + i * 18;
    const h = 50 + i * 12;
    const x = (i * width) / 6 - 20;
    const y = height * 0.38 + (i % 2) * 24;
    ctx.fillRect(x, y, w, h);
  }
}

export function drawWindowFrame(ctx, x, y, w, h) {
  ctx.fillStyle = '#5f432e';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#7d5a3d';
  ctx.fillRect(x + 10, y + 10, w - 20, h - 20);
  ctx.fillStyle = '#4e3525';
  ctx.fillRect(x + w / 2 - 2, y + 10, 4, h - 20);
  ctx.fillRect(x + 10, y + h * 0.55, w - 20, 4);
}

export function drawBirdIcon(ctx, x, y, size, color = '#ffffff') {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, size * 0.28, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.ellipse(x + size * 0.35, y, size * 0.32, size * 0.24, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#f0b35a';
  ctx.beginPath();
  ctx.moveTo(x + size * 0.62, y - 2);
  ctx.lineTo(x + size * 0.78, y + 2);
  ctx.lineTo(x + size * 0.62, y + 6);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawFeatherIcon(ctx, x, y, w, h, active) {
  ctx.save();
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, active ? '#ffe69a' : '#f6f1dd');
  g.addColorStop(1, active ? '#ffb869' : '#d7cbaa');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.2, y + h * 0.1);
  ctx.quadraticCurveTo(x + w * 0.95, y + h * 0.2, x + w * 0.6, y + h * 0.95);
  ctx.quadraticCurveTo(x + w * 0.3, y + h * 0.8, x + w * 0.2, y + h * 0.1);
  ctx.fill();

  ctx.strokeStyle = active ? '#bc6c25' : '#907f62';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.28, y + h * 0.2);
  ctx.lineTo(x + w * 0.56, y + h * 0.88);
  ctx.stroke();
  ctx.restore();
}

export function drawObjectChip(ctx, x, y, text) {
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.24)';
  ctx.fillRect(x, y, 68, 24);
  ctx.fillStyle = '#2e2016';
  ctx.font = '11px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text.slice(0, 4), x + 34, y + 12);
  ctx.restore();
}

export function drawPaperCard(ctx, x, y, w, h) {
  ctx.fillStyle = '#f9f4ea';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(121,90,62,0.35)';
  ctx.strokeRect(x, y, w, h);
}
