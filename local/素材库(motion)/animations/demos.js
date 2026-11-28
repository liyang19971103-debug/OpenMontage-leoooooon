/* Local, dependency-free instructional animations. All geometry uses a 960 × 540 view. */
(() => {
  const W = 960, H = 540;
  const TAU = 2 * Math.PI;
  const smooth = (a, b, t) => {
    const p = Math.max(0, Math.min(1, (t - a) / (b - a)));
    return p * p * (3 - 2 * p);
  };
  const line = (ctx, x, y, x2, y2, color, width = 2) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  };
  const circle = (ctx, x, y, r, color, stroke = false) => {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    if (stroke) { ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke(); }
    else { ctx.fillStyle = color; ctx.fill(); }
  };
  const label = (ctx, value, x, y, color, size = 26) => {
    ctx.font = `650 ${size}px -apple-system, "PingFang SC", sans-serif`;
    ctx.fillStyle = color;
    ctx.fillText(value, x, y);
  };
  const polygon = (ctx, points, color) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.closePath();
    ctx.fill();
  };

  // Adapted ruler motif from @nxxxxxx's MotionGit Two Clocks, v1.0.0.
  // https://motiongit.com/@nxxxxxx/two-clocks — source and license in README.md.
  function ruler(ctx, y, ink) {
    line(ctx, 116, y, 843, y, ink, 3);
    for (let i = 0; i <= 24; i++) {
      const x = 116 + 727 * i / 24;
      line(ctx, x, y, x, y + (i % 4 ? 14 : 28), ink, i % 4 ? 1 : 2);
    }
  }
  function clocks(ctx, time) {
    const red = '#bf4332', ink = '#2e2d28';
    ctx.fillStyle = '#f3eee2';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#a09a811a';
    for (let i = 0; i < 500; i++) ctx.fillRect((i * 107) % W, ((i * i * 19) + i * 31) % H, 2, 2);
    const aligned = smooth(.48, 1.85, time) * (1 - smooth(2.75, 3.8, time));
    const x = 645 + (479.5 - 645) * aligned;
    ctx.save();
    ctx.globalAlpha = aligned;
    line(ctx, 479.5, 154, 479.5, 392, '#b947376a', 2);
    ctx.restore();
    label(ctx, '上轨 · 固定', 116, 173, ink, 24);
    label(ctx, '下轨 · 对齐', 116, 329, ink, 24);
    ruler(ctx, 217, ink);
    ruler(ctx, 373, ink);
    circle(ctx, 479.5, 217, 11, ink);
    circle(ctx, x, 373, 14, red);
    const pulse = smooth(1.52, 2.5, time);
    ctx.save();
    ctx.globalAlpha = (1 - pulse) * smooth(1.65, 1.85, time);
    circle(ctx, 479.5, 373, 17 + 52 * pulse, red, true);
    ctx.restore();
  }
  function parallax(ctx, time) {
    const amount = (1 - Math.cos(TAU * time / 4)) / 2;
    ctx.fillStyle = '#ebefe5';
    ctx.fillRect(0, 0, W, H);
    // Larger displacements belong to the planes that are closer to the viewer.
    ctx.save();
    ctx.translate(18 - 38 * amount, 0);
    circle(ctx, 755, 132, 55, '#dbcb96');
    polygon(ctx, [[-80,325],[115,169],[269,314],[449,186],[605,306],[756,226],[1055,350],[1055,540],[-80,540]], '#c3cdbd');
    ctx.restore();
    ctx.save();
    ctx.translate(25 - 116 * amount, 0);
    ctx.fillStyle = '#738c7a';
    for (const [x, y, w] of [[45,291,101],[184,262,122],[336,311,123],[496,249,151],[690,295,97],[824,264,118],[990,302,110]]) {
      ctx.fillRect(x,y,w,450-y);
      for (let row = y + 22; row < 405; row += 28) {
        line(ctx,x + 12,row,x + w - 12,row,'#d2ded0',2);
      }
    }
    ctx.restore();
    ctx.fillStyle = '#d9dfcc';
    ctx.fillRect(0, 438, W, 102);
    line(ctx,0,451,W,451,'#8c9a84');
    ctx.save();
    ctx.translate(30 - 245 * amount, 0);
    for (const [x, y, scale] of [[166,449,1.05],[597,458,.8],[927,453,1.1],[1182,466,.86]]) {
      line(ctx,x,y-3,x,y-128*scale,'#315348',9);
      circle(ctx,x-22*scale,y-115*scale,33*scale,'#315348');
      circle(ctx,x+19*scale,y-122*scale,39*scale,'#315348');
      circle(ctx,x,y-153*scale,37*scale,'#315348');
    }
    ctx.restore();
    label(ctx,'远景慢 · 近景快', 62, 509, '#304a3e');
  }
  window.VISUAL_ATLAS_DEMOS = {clocks, parallax};
})();
