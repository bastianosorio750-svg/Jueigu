export interface RoomViewportMetrics {
  padX: number;
  padTop: number;
  innerW: number;
  innerH: number;
  floorY: number;
}

export function syncCanvasResolution(canvas: HTMLCanvasElement): boolean {
  const rect = canvas.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return false;
  const dpr = window.devicePixelRatio || 1;
  const tw = Math.round(rect.width * dpr);
  const th = Math.round(rect.height * dpr);
  if (canvas.width !== tw || canvas.height !== th) {
    canvas.width = tw;
    canvas.height = th;
  }
  return true;
}

export function drawLabRoomBackdrop(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  roomW_m: number,
  roomH_m: number,
  accentColor = 'rgba(6, 182, 212, 0.35)'
): RoomViewportMetrics {
  const padX = W * 0.045;
  const padTop = H * 0.05;
  const padBot = H * 0.075;
  const innerW = W - padX * 2;
  const innerH = H - padTop - padBot;

  // Back wall
  const gradBack = ctx.createLinearGradient(0, padTop, 0, padTop + innerH);
  gradBack.addColorStop(0, '#060c1a');
  gradBack.addColorStop(1, '#091326');
  ctx.fillStyle = gradBack;
  ctx.fillRect(padX, padTop, innerW, innerH);

  // Perspective floor
  const gradFloor = ctx.createLinearGradient(0, padTop + innerH, 0, H);
  gradFloor.addColorStop(0, '#0c1934');
  gradFloor.addColorStop(1, '#040814');
  ctx.fillStyle = gradFloor;
  ctx.beginPath();
  ctx.moveTo(padX, padTop + innerH);
  ctx.lineTo(padX + innerW, padTop + innerH);
  ctx.lineTo(W, H);
  ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fill();

  // Perspective ceiling
  ctx.fillStyle = '#040815';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(W, 0);
  ctx.lineTo(padX + innerW, padTop);
  ctx.lineTo(padX, padTop);
  ctx.closePath();
  ctx.fill();

  // Metric coordinate grid
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.1)';
  ctx.lineWidth = 1;
  for (let m = 1; m < roomW_m; m++) {
    const x = padX + (m / roomW_m) * innerW;
    ctx.beginPath();
    ctx.moveTo(x, padTop);
    ctx.lineTo(x, padTop + innerH);
    ctx.stroke();

    const xBot = (x - W / 2) * 1.12 + W / 2;
    ctx.beginPath();
    ctx.moveTo(x, padTop + innerH);
    ctx.lineTo(xBot, H);
    ctx.stroke();
  }
  for (let m = 1; m < roomH_m; m++) {
    const y = padTop + (m / roomH_m) * innerH;
    ctx.beginPath();
    ctx.moveTo(padX, y);
    ctx.lineTo(padX + innerW, y);
    ctx.stroke();
  }

  // Room framing & depth corner edges
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(padX, padTop, innerW, innerH);

  ctx.strokeStyle = 'rgba(148, 163, 184, 0.18)';
  const corners: [number, number, number, number][] = [
    [0, 0, padX, padTop],
    [W, 0, padX + innerW, padTop],
    [0, H, padX, padTop + innerH],
    [W, H, padX + innerW, padTop + innerH],
  ];
  for (const [x1, y1, x2, y2] of corners) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  // Metric scale markers
  ctx.fillStyle = 'rgba(148, 163, 184, 0.72)';
  ctx.font = `${Math.max(10, W * 0.0125)}px "JetBrains Mono", monospace`;
  ctx.textAlign = 'center';
  for (let m = 0; m <= roomW_m; m += 2) {
    const x = padX + (m / roomW_m) * innerW;
    ctx.fillText(`${m} m`, x, padTop + innerH + Math.max(12, padBot * 0.56));
  }

  return { padX, padTop, innerW, innerH, floorY: padTop + innerH };
}

export function drawArrow(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string
): void {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 3) return;
  const angle = Math.atan2(dy, dx);
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  const head = Math.min(9, len * 0.35);
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(
    x2 - head * Math.cos(angle - 0.45),
    y2 - head * Math.sin(angle - 0.45)
  );
  ctx.lineTo(
    x2 - head * Math.cos(angle + 0.45),
    y2 - head * Math.sin(angle + 0.45)
  );
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
