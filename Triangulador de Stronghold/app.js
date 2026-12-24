function parseF3C(texto, num) {
  const match = texto.match(/tp\s+@s\s+(-?\d+\.?\d*)\s+(-?\d+\.?\d*)\s+(-?\d+\.?\d*)\s+(-?\d+\.?\d*)/);
  if (match) {
    document.getElementById("x" + num).value = parseFloat(match[1]).toFixed(2);
    document.getElementById("z" + num).value = parseFloat(match[3]).toFixed(2);
    document.getElementById("ang" + num).value = parseFloat(match[4]).toFixed(2);
    calcular();
  }
}

function calcular() {
  const x1 = parseFloat(document.getElementById("x1").value);
  const z1 = parseFloat(document.getElementById("z1").value);
  const ang1 = parseFloat(document.getElementById("ang1").value);
  const x2 = parseFloat(document.getElementById("x2").value);
  const z2 = parseFloat(document.getElementById("z2").value);
  const ang2 = parseFloat(document.getElementById("ang2").value);
  const resBox = document.getElementById("resultado");

  if (isNaN(x1) || isNaN(z1) || isNaN(ang1) || isNaN(x2) || isNaN(z2) || isNaN(ang2)) {
    resBox.className = "result-box error";
    resBox.textContent = "Por favor completa todos los campos numéricos.";
    return;
  }

  const rad1 = (ang1 * Math.PI) / 180;
  const rad2 = (ang2 * Math.PI) / 180;
  const dx1 = -Math.sin(rad1), dz1 = Math.cos(rad1);
  const dx2 = -Math.sin(rad2), dz2 = Math.cos(rad2);
  const denom = dx1 * dz2 - dz1 * dx2;

  if (Math.abs(denom) < 0.0001) {
    resBox.className = "result-box error";
    resBox.textContent = "Los ángulos son paralelos. Muévete de lado y lanza otro ojo.";
    return;
  }

  const t1 = ((x2 - x1) * dz2 - (z2 - z1) * dx2) / denom;
  const t2 = ((x2 - x1) * dz1 - (z2 - z1) * dx1) / denom;

  if (t1 < 0 || t2 < 0) {
    resBox.className = "result-box error";
    resBox.textContent = "Las trayectorias divergen hacia atrás. Revisa los ángulos.";
    return;
  }

  const targetX = Math.round(x1 + t1 * dx1);
  const targetZ = Math.round(z1 + t1 * dz1);
  const exactX = Math.floor(targetX / 16) * 16 + 4;
  const exactZ = Math.floor(targetZ / 16) * 16 + 4;

  resBox.className = "result-box";
  resBox.innerHTML =
    "<div class='stat'><strong>Cruce estimado:</strong> X = " + targetX + ", Z = " + targetZ + "</div>" +
    "<div class='stat'><strong>Bloque exacto del Chunk (4, 4):</strong> X = " + exactX + ", Z = " + exactZ + "</div>" +
    "<div class='stat'><strong>Portal en el Nether:</strong> X = " + Math.round(exactX / 8) + ", Z = " + Math.round(exactZ / 8) + "</div>" +
    "<div class='stat'><strong>Distancia desde tiro 2:</strong> ~" + Math.round(t2) + " bloques</div>";

  dibujarMapa(x1, z1, x2, z2, exactX, exactZ);
}

function drawEnderEye(ctx, cx, cy, ringColor) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.beginPath();
  ctx.arc(0, 0, 12, 0, Math.PI * 2);
  ctx.fillStyle = ringColor + "33";
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = ringColor;
  ctx.stroke();

  const grad = ctx.createRadialGradient(-2, -2, 1, 0, 0, 8);
  grad.addColorStop(0, "#6ee7b7");
  grad.addColorStop(0.6, "#059669");
  grad.addColorStop(1, "#064e3b");
  ctx.beginPath();
  ctx.arc(0, 0, 8, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.fillStyle = "#022c22";
  ctx.beginPath();
  ctx.ellipse(0, 0, 2.2, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#ecfdf5";
  ctx.beginPath();
  ctx.arc(-2.5, -2.5, 1.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawEndPortal(ctx, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  const size = 26, half = 13;
  ctx.shadowColor = "#10b981";
  ctx.shadowBlur = 14;
  ctx.fillStyle = "#020617";
  ctx.fillRect(-half, -half, size, size);
  ctx.shadowBlur = 0;

  const stars = [[-5, -4, "#38bdf8"], [4, -5, "#a855f7"], [-3, 5, "#10b981"], [5, 4, "#60a5fa"], [0, 0, "#e2e8f0"]];
  for (let i = 0; i < stars.length; i++) {
    ctx.fillStyle = stars[i][2];
    ctx.fillRect(stars[i][0], stars[i][1], 2, 2);
  }

  ctx.strokeStyle = "#d6d3a1";
  ctx.lineWidth = 3.5;
  ctx.strokeRect(-half, -half, size, size);

  ctx.fillStyle = "#10b981";
  const slots = [-7, 0, 7];
  for (let i = 0; i < slots.length; i++) {
    const p = slots[i];
    ctx.fillRect(p - 1.5, -half - 1.5, 3, 3);
    ctx.fillRect(p - 1.5, half - 1.5, 3, 3);
    ctx.fillRect(-half - 1.5, p - 1.5, 3, 3);
    ctx.fillRect(half - 1.5, p - 1.5, 3, 3);
  }
  ctx.restore();
}

function drawLabel(ctx, text, cx, cy, offsetY, canvasWidth) {
  ctx.font = "bold 11.5px system-ui";
  const boxW = ctx.measureText(text).width + 12;
  const boxH = 18;
  let bx = cx - boxW / 2;
  const by = cy + offsetY;
  if (bx < 8) bx = 8;
  if (bx + boxW > canvasWidth - 8) bx = canvasWidth - boxW - 8;

  ctx.fillStyle = "rgba(15, 18, 24, 0.9)";
  ctx.strokeStyle = "#2e3646";
  ctx.lineWidth = 1;
  ctx.fillRect(bx, by, boxW, boxH);
  ctx.strokeRect(bx, by, boxW, boxH);

  ctx.fillStyle = "#f1f5f9";
  ctx.fillText(text, bx + 6, by + 13);
}

function dibujarMapa(x1, z1, x2, z2, tx, tz) {
  const canvas = document.getElementById("mapa");
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const minX = Math.min(x1, x2, tx), maxX = Math.max(x1, x2, tx);
  const minZ = Math.min(z1, z2, tz), maxZ = Math.max(z1, z2, tz);
  const padding = 65;
  const spanX = Math.max(maxX - minX, 100);
  const spanZ = Math.max(maxZ - minZ, 100);
  const scale = Math.min((canvas.width - padding * 2) / spanX, (canvas.height - padding * 2) / spanZ);
  const centerX = (minX + maxX) / 2;
  const centerZ = (minZ + maxZ) / 2;

  const toCanvas = function(x, z) {
    return {
      cx: canvas.width / 2 + (x - centerX) * scale,
      cy: canvas.height / 2 + (z - centerZ) * scale
    };
  };

  const p1 = toCanvas(x1, z1);
  const p2 = toCanvas(x2, z2);
  const pt = toCanvas(tx, tz);

  ctx.strokeStyle = "#141a24";
  ctx.lineWidth = 1;
  for (let i = 0; i < canvas.width; i += 32) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, canvas.height); ctx.stroke();
  }
  for (let j = 0; j < canvas.height; j += 32) {
    ctx.beginPath(); ctx.moveTo(0, j); ctx.lineTo(canvas.width, j); ctx.stroke();
  }

  ctx.fillStyle = "#64748b";
  ctx.font = "bold 11px system-ui";
  ctx.fillText("N (-Z)", canvas.width - 52, 22);
  ctx.fillText("S (+Z)", canvas.width - 52, 54);
  ctx.fillText("O", canvas.width - 66, 38);
  ctx.fillText("E", canvas.width - 22, 38);

  const drawRay = function(start, end, color) {
    const grad = ctx.createLinearGradient(start.cx, start.cy, end.cx, end.cy);
    grad.addColorStop(0, color);
    grad.addColorStop(1, "#10b981");
    ctx.save();
    ctx.setLineDash([6, 4]);
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = grad;
    ctx.beginPath();
    ctx.moveTo(start.cx, start.cy);
    ctx.lineTo(end.cx, end.cy);
    ctx.stroke();
    ctx.restore();
  };

  drawRay(p1, pt, "#38bdf8");
  drawRay(p2, pt, "#f59e0b");

  drawEndPortal(ctx, pt.cx, pt.cy);
  drawEnderEye(ctx, p1.cx, p1.cy, "#38bdf8");
  drawEnderEye(ctx, p2.cx, p2.cy, "#f59e0b");

  drawLabel(ctx, "Tiro 1 (" + Math.round(x1) + ", " + Math.round(z1) + ")", p1.cx, p1.cy, p1.cy < pt.cy ? -30 : 18, canvas.width);
  drawLabel(ctx, "Tiro 2 (" + Math.round(x2) + ", " + Math.round(z2) + ")", p2.cx, p2.cy, p2.cy < pt.cy ? -30 : 18, canvas.width);
  drawLabel(ctx, "Stronghold (" + tx + ", " + tz + ")", pt.cx, pt.cy, pt.cy < p1.cy ? -34 : 20, canvas.width);
}

calcular();
