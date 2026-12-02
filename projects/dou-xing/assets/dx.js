/*
 * 《都行》 — scene engine.
 *
 * Every visible thing is a PURE FUNCTION OF TIME: render(t) poses the hero, the doors,
 * the openers, the camera, captions and FX from the timeline alone. GSAP is only the
 * clock (one paused timeline, one proxy tween that calls render). That is what lets the
 * hook literally replay the ending, and the "rewind" scrub backwards through the whole
 * life in 1.6 s — any frame can be sampled in any order.
 *
 * Inputs: window.DX_TL (timeline.gen.js), window.INK_CLIPS (CMU mocap via ink-theater),
 *         window.DX_GLYPHS (baked font outlines), window.InkTheater (ink strokes, springs).
 * Motion: all body motion is real mocap (walk_side, star_jump, sit_side, wave); the
 *         story layer only *deforms* those poses (the scars each door leaves).
 */
(function () {
  "use strict";
  var TL = window.DX_TL, CL = window.INK_CLIPS, GL = window.DX_GLYPHS, IT = window.InkTheater;
  var NS = "http://www.w3.org/2000/svg";
  var BEAT = TL.beat_s, DUR = TL.duration_beats * BEAT;
  var INK = "#1d1b18", GRAY = "#9a9387", RED = "#c23b22", BLUE = "#2c5aa0", PAPER = "#f4efe6", PANEL = "#e8dfcf";
  var GROUND = 880;

  // ------------------------------------------------------------------ utils
  function el(tag, a, parent) { var n = document.createElementNS(NS, tag); if (a) for (var k in a) n.setAttribute(k, a[k]); if (parent) parent.appendChild(n); return n; }
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function seg(b, a, z) { return clamp((b - a) / (z - a), 0, 1); }
  function lerp(a, b, k) { return a + (b - a) * k; }
  function sm(k) { return k * k * (3 - 2 * k); }
  function eio(k) { return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; }
  function eout(k) { return 1 - Math.pow(1 - k, 3); }
  function ein(k) { return k * k; }
  var OVER = IT.ease.overshoot, SETTLE = IT.ease.settle, BOUNCY = IT.ease.bouncy;
  function r1(x) { return Math.round(x * 10) / 10; }
  // decaying wobble (closed form, seek-safe): amplitude a, freq f (Hz), decay d, dt seconds since impulse
  function wob(dt, a, f, d) { return dt < 0 ? 0 : a * Math.exp(-d * dt) * Math.sin(2 * Math.PI * f * dt); }

  // ------------------------------------------------------------------ poses
  var K = ["hips", "chest", "neck", "head", "shR", "elR", "haR", "shL", "elL", "haL", "hipR", "knR", "ftR", "hipL", "knL", "ftL"];
  var UPPER = ["chest", "neck", "head", "shR", "elR", "haR", "shL", "elL", "haL"];
  function cp(p) { var o = { rootY: p.rootY || 0 }; K.forEach(function (k) { o[k] = [p[k][0], p[k][1]]; }); return o; }
  function lerpPose(a, b, k) { var o = { rootY: lerp(a.rootY || 0, b.rootY || 0, k) }; K.forEach(function (j) { o[j] = [lerp(a[j][0], b[j][0], k), lerp(a[j][1], b[j][1], k)]; }); return o; }
  function mv(p, keys, dx, dy) { keys.forEach(function (k) { p[k][0] += dx; p[k][1] += dy; }); }
  function rot(p, keys, c, ang) {
    var s = Math.sin(ang), co = Math.cos(ang);
    keys.forEach(function (k) { var x = p[k][0] - c[0], y = p[k][1] - c[1]; p[k] = [c[0] + x * co - y * s, c[1] + x * s + y * co]; });
  }
  function toward(p, k, tgt, w) { p[k][0] = lerp(p[k][0], tgt[0], w); p[k][1] = lerp(p[k][1], tgt[1], w); }
  function footY(p) { return Math.max(p.ftR[1], p.ftL[1]); }

  var SJ = CL.star_jump.frames, WALK = CL.walk_side, SIT = CL.sit_side, WAVE = CL.wave;
  var STAND = cp(SJ[111]); STAND.rootY = 0;
  var STAR = cp(SJ[54]); STAR.rootY = 0;
  var WALK_LOOP = 66;

  // The scars. Frontal deformation (the shape a door demands / what is left after it).
  //  g legs together · a arms pinned · hd head down        (要懂事)
  //  s shoulders up, hands clasped · sk shrink              (别跟同学争)
  //  q squat into a box, arms folded                         (找个稳定的吧)
  //  t tilt under a weight                                   (周末来加个班)
  //  c curl into a question mark                             (你就不能为我改改吗)
  function deformFront(P, D) {
    var p = cp(P), sgn;
    var g = D.g || 0, a = D.a || 0, hd = D.hd || 0, s = D.s || 0, sk = D.sk || 0, q = D.q || 0, t = D.t || 0, c = D.c || 0;
    if (g) { ["R", "L"].forEach(function (S) { p["kn" + S][0] *= 1 - 0.5 * g; p["ft" + S][0] *= 1 - 0.68 * g; p["hip" + S][0] *= 1 - 0.25 * g; }); }
    if (a) {
      ["R", "L"].forEach(function (S) {
        var sh = p["sh" + S], sg = sh[0] < 0 ? -1 : 1;
        toward(p, "el" + S, [sh[0] * 0.96 + sg * 2, sh[1] + 98], a);
        toward(p, "ha" + S, [sh[0] * 0.92 + sg * 2, sh[1] + 150], a);
      });
    }
    if (hd) { p.head[1] += 30 * hd; p.head[0] += 4 * hd; p.neck[1] += 6 * hd; }
    if (s) {
      ["R", "L"].forEach(function (S) {
        var sh = p["sh" + S], ox = sh[0], oy = sh[1];
        sh[0] = ox * (1 - 0.24 * s); sh[1] = oy - 20 * s;
        mv(p, ["el" + S, "ha" + S], sh[0] - ox, sh[1] - oy);
        var sg = ox < 0 ? -1 : 1;
        toward(p, "el" + S, [sh[0] + sg * 14, sh[1] + 70], 0.55 * s);
        toward(p, "ha" + S, [sg * 9, p.chest[1] + 46], 0.7 * s);
      });
      p.head[1] += 24 * s; p.neck[1] += 10 * s;
    }
    if (q) {
      mv(p, ["hips", "hipR", "hipL"].concat(UPPER), 0, 82 * q);
      ["R", "L"].forEach(function (S) {
        var sg = p["kn" + S][0] < 0 ? -1 : 1;
        p["kn" + S][0] += sg * 62 * q; p["kn" + S][1] += 44 * q; p["ft" + S][0] += sg * 10 * q;
        var sh = p["sh" + S];
        toward(p, "el" + S, [sh[0] + sg * 20, sh[1] + 62], 0.75 * q);
        toward(p, "ha" + S, [-sg * 34, p.chest[1] + 26], 0.75 * q);
      });
    }
    if (t) {
      rot(p, UPPER, p.hips, 0.24 * t);
      rot(p, ["head"], p.neck, 0.36 * t);
      p.haL[1] += 40 * t; p.elL[1] += 18 * t; p.haL[0] += 8 * t;
    }
    if (c) {
      // the stem stays (legs pressed together), the top bends right and hooks down — a "?"
      ["R", "L"].forEach(function (S) { p["ft" + S][0] *= 1 - 0.75 * c; p["kn" + S][0] = p["kn" + S][0] * (1 - 0.6 * c) + 14 * c; });
      rot(p, UPPER, p.hips, 0.36 * c);
      rot(p, ["head"], p.neck, 1.2 * c);
      p.head[1] += 14 * c;
      ["R", "L"].forEach(function (S) {
        var sh = p["sh" + S];
        toward(p, "el" + S, [sh[0] * 0.7 + 24, sh[1] + 76], 0.6 * c);
        toward(p, "ha" + S, [p.hips[0] + 18 + (S === "R" ? -14 : 14), p.hips[1] - 4], 0.6 * c);
      });
    }
    if (sk) {
      var fy = footY(p), f = 1 - 0.14 * sk;
      K.forEach(function (k) { p[k][0] *= f; p[k][1] = fy + (p[k][1] - fy) * f; });
    }
    return p;
  }
  // the same scars, read in profile while walking
  function deformSide(P, D) {
    var p = cp(P);
    var a = D.a || 0, hd = D.hd || 0, s = D.s || 0, q = D.q || 0, t = D.t || 0, c = D.c || 0, sk = D.sk || 0;
    if (a) { ["R", "L"].forEach(function (S) { var sh = p["sh" + S]; toward(p, "el" + S, [sh[0] + 4, sh[1] + 96], 0.5 * a); toward(p, "ha" + S, [sh[0] + 8, sh[1] + 150], 0.5 * a); }); }
    if (hd) rot(p, ["head"], p.neck, 0.5 * hd);
    if (s) { mv(p, ["shR", "shL", "elR", "elL", "haR", "haL"], 0, -12 * s); p.head[1] += 16 * s; p.head[0] += 6 * s; }
    if (q) { mv(p, ["hips", "hipR", "hipL"].concat(UPPER), 0, 46 * q); p.knR[0] += 34 * q; p.knL[0] += 34 * q; p.knR[1] += 22 * q; p.knL[1] += 22 * q; }
    if (t || c) rot(p, UPPER, p.hips, 0.3 * t + 0.22 * c);
    if (c) rot(p, ["head"], p.neck, 0.55 * c);
    if (sk) { var fy = footY(p), f = 1 - 0.14 * sk; K.forEach(function (k) { p[k][0] *= f; p[k][1] = fy + (p[k][1] - fy) * f; }); }
    return p;
  }
  function addD(A, B, w) { var o = {}, k; for (k in A) o[k] = A[k]; for (k in B) o[k] = (o[k] || 0) + B[k] * (w == null ? 1 : w); return o; }
  function mixD(A, B, k) { var o = {}, j, keys = {}; for (j in A) keys[j] = 1; for (j in B) keys[j] = 1; for (j in keys) o[j] = lerp(A[j] || 0, B[j] || 0, k); return o; }

  // ------------------------------------------------------------------ the story data
  var DOORS = TL.doors.map(function (d) { var o = {}; for (var k in d) o[k] = d[k]; return o; });
  var DEMAND = {
    d1: { g: 1, a: 1, hd: 1 }, d2: { s: 1, sk: 1 }, d3: { q: 1 }, d4: { t: 1 }, d5: { c: 1 }
  };
  var KEEP = { d1: { g: 0.5, a: 0.45, hd: 0.5 }, d2: { s: 0.5, sk: 0.25 }, d3: { q: 0.32 }, d4: { t: 0.5 }, d5: { c: 0.42 } };
  var AGES = { "6岁": 0.62, "12岁": 0.76, "22岁": 0.95, "26岁": 1.0, "29岁": 1.0 };
  var Bt = TL.beats;
  (function () {
    var kept = {};
    DOORS.forEach(function (d) {
      d.before = kept;
      d.target = (function () { var o = {}, k; for (k in kept) o[k] = kept[k]; for (k in DEMAND[d.id]) o[k] = Math.max(o[k] || 0, DEMAND[d.id][k]); return o; })();
      kept = (function () { var o = {}, k; for (k in d.before) o[k] = d.before[k]; for (k in KEEP[d.id]) o[k] = KEEP[d.id][k]; return o; })();
      d.after = kept;
      d.s = AGES[d.age];
      d.s2 = d.grow_to ? AGES[d.grow_to] : d.s;
    });
  })();
  var SCARS = DOORS[DOORS.length - 1].after;
  var HELP_TARGET = addD(SCARS, { t: 0.42 });

  // ------------------------------------------------------------------ age / scale
  function heroScale(b) {
    if (b < DOORS[0].walk[0]) return DOORS[0].s;
    for (var i = 0; i < DOORS.length; i++) {
      var d = DOORS[i];
      if (!d.walk) return d.s;
      var nxt = DOORS[i + 1];
      if (b < d.walk[0]) return d.s;
      if (b < d.walk[1]) return lerp(d.s, d.s2, sm(seg(b, d.walk[0] + 0.6, d.walk[1] - 0.8)));
      if (nxt && b < nxt.arrive) return d.s2;
    }
    return 1;
  }
  function headK(s) { return 1 + 0.55 * clamp((1 - s) / 0.38, 0, 1); }
  function zFollow(s) { return 1 / (0.24 + 0.76 * s); }

  // ------------------------------------------------------------------ hero position (integrated walking)
  // walking segments: [from, to, dir]; within each, the side walk plays and x advances at the clip's own stride speed.
  var WALKS = [];
  DOORS.forEach(function (d) { if (d.walk) WALKS.push([d.walk[0] + 0.4, d.walk[1] - 0.4, 1]); });
  WALKS.push([Bt.own_walk[0] + 0.4, Bt.own_walk[1] - 0.4, 1]);
  WALKS.push([Bt.exit_walk[0] + 0.3, Bt.exit_walk[1] + 4, 1]);
  var STRIDE = 425; // px/s at scale 1 (measured from CMU 02_01 root motion)
  var XS = [], XSTEP = 1 / 120;
  (function () {
    var x = 0;
    for (var tt = 0; tt <= DUR + 2; tt += XSTEP) {
      XS.push(x);
      var b = tt / BEAT;
      for (var i = 0; i < WALKS.length; i++) if (b >= WALKS[i][0] && b < WALKS[i][1]) { x += STRIDE * heroScale(b) * XSTEP * WALKS[i][2]; break; }
    }
  })();
  function heroX(b) { var i = (b * BEAT) / XSTEP, i0 = Math.floor(clamp(i, 0, XS.length - 2)); return lerp(XS[i0], XS[i0 + 1], clamp(i - i0, 0, 1)); }
  function walkingAt(b) { for (var i = 0; i < WALKS.length; i++) if (b >= WALKS[i][0] && b < WALKS[i][1]) return WALKS[i]; return null; }

  function doorW(s) { return 330 * s; }
  function doorH(s) { return 612 * s; }
  DOORS.forEach(function (d) {
    d.x = heroX(d.capture); d.bx = d.x + doorW(d.s) + 40 * d.s;
    d.ox = d.bx + doorW(d.s) * 0.5 + 64;
  });
  var END_X = heroX(Bt.own_arrive);
  var OWN = { s: 1, x: END_X, bx: END_X + doorW(1) + 60 };
  var HELP = { s: 1, x: END_X, bx: END_X - doorW(1) - 60 };

  // ------------------------------------------------------------------ text from baked glyphs
  function textG(str, font, size, opt) {
    opt = opt || {};
    var F = GL[font], g = el("g", {}), x = 0, spans = [], color = opt.color || INK;
    var chars = Array.from(str), sc = size / 1000, track = (opt.track || 0) * size;
    chars.forEach(function (ch, i) {
      var gl = F.glyphs[ch];
      var col = (opt.colorAt && opt.colorAt(i, ch)) || color;
      if (!gl) { x += size * 0.5; return; }
      var p = el("path", { d: gl.d, fill: col, transform: "translate(" + r1(x) + ",0) scale(" + sc + ")" }, g);
      spans.push({ el: p, x: x, w: gl.a * sc });
      x += gl.a * sc + track;
    });
    var w = x - track, ox = opt.align === "left" ? 0 : opt.align === "right" ? -w : -w / 2;
    g.setAttribute("transform", "translate(" + r1(ox) + "," + r1(size * 0.36) + ")");
    var outer = el("g", {}); outer.appendChild(g);
    return { g: outer, glyphs: spans, w: w };
  }

  // ------------------------------------------------------------------ DOM scaffold
  var svg = document.getElementById("stage");
  var turb = document.getElementById("boilTurb"), turb2 = document.getElementById("boilTurb2");
  var cam = document.getElementById("cam");
  var L = {};
  ["ground", "openers", "doorsBack", "heroBack", "doors", "heroFront", "fx"].forEach(function (n) { L[n] = el("g", { id: "L-" + n }, cam); });
  var HUD = document.getElementById("hud");

  // ------------------------------------------------------------------ ground
  var GX0 = -1400, GX1 = END_X + 2600;
  var groundPath = el("path", { d: IT.inkPath([[GX0, GROUND], [GX1, GROUND + 2]], { step: 70, wobble: 1.4, seed: 3 }), fill: "none", stroke: INK, "stroke-width": 3.2, "stroke-linecap": "round" }, L.ground);
  var groundLen = GX1 - GX0;
  var ticks = el("g", { stroke: INK, "stroke-width": 2, "stroke-linecap": "round", fill: "none", opacity: 0.55 }, L.ground);
  (function () {
    var R = IT.rng(11), x = GX0;
    while (x < GX1) {
      x += 90 + R() * 210;
      var w = 10 + R() * 26, y = GROUND + 16 + R() * 38;
      el("path", { d: "M" + r1(x) + " " + r1(y) + " l" + r1(w) + " " + r1((R() - 0.5) * 2) }, ticks);
    }
  })();

  // ------------------------------------------------------------------ puppet (ink stick figure with a face)
  function Puppet(parent, opt) {
    opt = opt || {};
    var g = el("g", {}, parent), col = opt.color || INK;
    var ink = el("g", { filter: "url(#boil)" }, g);
    function lp() { return el("path", { fill: "none", stroke: col, "stroke-linecap": "round", "stroke-linejoin": "round" }, ink); }
    var self = {
      g: g, col: col,
      legL: lp(), legR: lp(), spine: lp(), armL: lp(), armR: lp(),
      head: el("circle", { fill: PAPER, stroke: col }, ink),
      eyeL: el("circle", { fill: col }, ink), eyeR: el("circle", { fill: col }, ink),
      mouth: el("path", { fill: "none", stroke: col, "stroke-linecap": "round" }, ink),
      acc: el("g", { fill: "none", stroke: col, "stroke-linecap": "round", "stroke-linejoin": "round" }, ink),
      kind: opt.kind || null
    };
    self.parts = [self.legL, self.legR, self.spine, self.armL, self.armR, self.head];
    if (self.kind) buildAcc(self);
    return self;
  }
  function P2(p) { return r1(p[0]) + " " + r1(p[1]); }
  // st: {x, ground, s, hk (head size k), sw (screen stroke px), z (camera zoom), face:{side, look, smile, eyes}, reveal}
  function drawPuppet(pu, po, st) {
    var s = st.s, hr = 44 * (st.hk || 1), sw = (st.sw || 7) / ((st.z || 1) * s);
    var gy = st.groundY != null ? st.groundY : footY(po);
    pu.g.setAttribute("transform", "translate(" + r1(st.x) + "," + r1(st.ground - (gy - (po.rootY || 0)) * s) + ") scale(" + (st.flip ? -s : s) + "," + s + ")");
    pu.parts.forEach(function (p) { p.setAttribute("stroke-width", r1(sw)); });
    var hc = [po.head[0], po.head[1] - hr * 0.32];
    pu.head.setAttribute("cx", r1(hc[0])); pu.head.setAttribute("cy", r1(hc[1])); pu.head.setAttribute("r", r1(hr));
    function poly(path, pts) { path.setAttribute("d", "M" + pts.map(P2).join(" L")); var L = 0; for (var i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); path._len = L; }
    poly(pu.spine, [po.hips, po.chest, po.neck, [hc[0], hc[1] + hr]]);
    poly(pu.armR, [po.shR, po.elR, po.haR]);
    poly(pu.armL, [po.shL, po.elL, po.haL]);
    poly(pu.legR, [po.hipR, po.knR, po.ftR]);
    poly(pu.legL, [po.hipL, po.knL, po.ftL]);
    pu.head._len = 2 * Math.PI * hr;
    // face
    var f = st.face || {}, er = hr * 0.085 + sw * 0.15, look = f.look || 0, lookY = f.lookY || 0;
    var tilt = f.tilt || 0;
    if (f.side) {
      pu.eyeR.setAttribute("cx", r1(hc[0] + hr * 0.42)); pu.eyeR.setAttribute("cy", r1(hc[1] - hr * 0.08 + lookY * hr * 0.15)); pu.eyeR.setAttribute("r", r1(er));
      pu.eyeL.setAttribute("r", 0);
      var mx = hc[0] + hr * 0.5, my = hc[1] + hr * 0.42;
      pu.mouth.setAttribute("d", "M" + r1(mx - hr * 0.2) + " " + r1(my) + " q" + r1(hr * 0.1) + " " + r1((f.smile || 0) * hr * 0.18) + " " + r1(hr * 0.2) + " 0");
    } else {
      var ex = hr * 0.3, ey = hc[1] - hr * 0.05 + lookY * hr * 0.16 + tilt * 0;
      pu.eyeR.setAttribute("cx", r1(hc[0] - ex + look * hr * 0.16)); pu.eyeR.setAttribute("cy", r1(ey + tilt * hr * 0.12)); pu.eyeR.setAttribute("r", r1(er));
      pu.eyeL.setAttribute("cx", r1(hc[0] + ex + look * hr * 0.16)); pu.eyeL.setAttribute("cy", r1(ey - tilt * hr * 0.12)); pu.eyeL.setAttribute("r", r1(er));
      var mw = hr * 0.26, my2 = hc[1] + hr * 0.4 + lookY * hr * 0.1;
      pu.mouth.setAttribute("d", "M" + r1(hc[0] - mw + look * hr * 0.12) + " " + r1(my2) + " q" + r1(mw) + " " + r1((f.smile || 0) * hr * 0.3) + " " + r1(mw * 2) + " 0");
    }
    pu.mouth.setAttribute("stroke-width", r1(sw * 0.62));
    if (pu.kind) drawAcc(pu, po, hc, hr, sw);
    // pencil reveal (0..1)
    var rv = st.reveal == null ? 1 : st.reveal;
    var seq = [pu.head, pu.spine, pu.armL, pu.armR, pu.legL, pu.legR];
    seq.forEach(function (p, i) {
      var k = clamp(rv * seq.length * 0.8 - i * 0.6, 0, 1);
      if (k >= 1) { p.style.strokeDasharray = "none"; p.style.opacity = 1; return; }
      var Lh = p._len || 600;
      p.style.strokeDasharray = r1(Lh * k) + " " + r1(Lh + 10);
      p.style.opacity = k > 0 ? 1 : 0;
    });
    var faceOn = clamp(rv * 1.4 - 0.4, 0, 1);
    [pu.eyeL, pu.eyeR, pu.mouth, pu.acc].forEach(function (e) { e.style.opacity = faceOn; });
  }
  function buildAcc(pu) {
    var a = pu.acc;
    pu.accEl = {};
    if (pu.kind === "mom") pu.accEl.bun = el("circle", { fill: pu.col }, a);
    if (pu.kind === "teacher") { pu.accEl.gl = el("path", {}, a); pu.accEl.book = el("path", { fill: PAPER }, a); }
    if (pu.kind === "dad") pu.accEl.cap = el("path", { fill: pu.col }, a);
    if (pu.kind === "boss") pu.accEl.tie = el("path", { fill: pu.col }, a);
    if (pu.kind === "partner") pu.accEl.hair = el("path", {}, a);
  }
  function drawAcc(pu, po, hc, hr, sw) {
    var A = pu.accEl, x = hc[0], y = hc[1];
    pu.acc.setAttribute("stroke-width", r1(sw * 0.8));
    if (A.bun) { A.bun.setAttribute("cx", r1(x + hr * 0.62)); A.bun.setAttribute("cy", r1(y - hr * 0.82)); A.bun.setAttribute("r", r1(hr * 0.34)); }
    if (A.gl) {
      var gy = y - hr * 0.05, gr = hr * 0.2;
      A.gl.setAttribute("d", "M" + r1(x - hr * 0.3 - gr) + " " + r1(gy) + " a" + r1(gr) + " " + r1(gr) + " 0 1 0 " + r1(gr * 2) + " 0 a" + r1(gr) + " " + r1(gr) + " 0 1 0 " + r1(-gr * 2) + " 0 M" + r1(x - hr * 0.3 + gr) + " " + r1(gy) + " L" + r1(x + hr * 0.3 - gr) + " " + r1(gy) + " M" + r1(x + hr * 0.3 + gr) + " " + r1(gy) + " a" + r1(gr) + " " + r1(gr) + " 0 1 0 " + r1(-gr * 2) + " 0 a" + r1(gr) + " " + r1(gr) + " 0 1 0 " + r1(gr * 2) + " 0");
      var h = po.haL;
      A.book.setAttribute("d", "M" + r1(h[0] - 6) + " " + r1(h[1] - 52) + " l44 -8 l6 60 l-44 8 z");
    }
    if (A.cap) A.cap.setAttribute("d", "M" + r1(x - hr * 1.02) + " " + r1(y - hr * 0.28) + " Q" + r1(x) + " " + r1(y - hr * 1.5) + " " + r1(x + hr * 1.02) + " " + r1(y - hr * 0.28) + " L" + r1(x + hr * 1.55) + " " + r1(y - hr * 0.2) + " Z");
    if (A.tie) { var n = po.neck, c = po.chest; A.tie.setAttribute("d", "M" + r1(n[0] - 7) + " " + r1(n[1] + 6) + " L" + r1(n[0] + 7) + " " + r1(n[1] + 6) + " L" + r1(lerp(n[0], c[0], 0.5) + 10) + " " + r1(n[1] + 62) + " L" + r1(lerp(n[0], c[0], 0.5)) + " " + r1(n[1] + 74) + " L" + r1(lerp(n[0], c[0], 0.5) - 10) + " " + r1(n[1] + 62) + " Z"); }
    if (A.hair) A.hair.setAttribute("d", "M" + r1(x - hr * 0.95) + " " + r1(y - hr * 0.2) + " Q" + r1(x - hr * 1.25) + " " + r1(y + hr * 0.9) + " " + r1(x - hr * 0.8) + " " + r1(y + hr * 1.45) + " M" + r1(x + hr * 0.95) + " " + r1(y - hr * 0.2) + " Q" + r1(x + hr * 1.25) + " " + r1(y + hr * 0.9) + " " + r1(x + hr * 0.8) + " " + r1(y + hr * 1.45));
  }

  // ------------------------------------------------------------------ fat silhouette = the door's hole
  function silhouette(po, s, fat, ground) {
    var gy = footY(po), hr = 44 * headK(s), g = [];
    function T(p) { return [p[0] * s, (p[1] - gy) * s + ground]; }
    function P(p) { var q = T(p); return r1(q[0]) + " " + r1(q[1]); }
    var hc = [po.head[0], po.head[1] - hr * 0.32];
    var d = "M" + P(po.hips) + " L" + P(po.chest) + " L" + P(po.neck) + " L" + P([hc[0], hc[1] + hr]) +
      " M" + P(po.shR) + " L" + P(po.elR) + " L" + P(po.haR) + " M" + P(po.shL) + " L" + P(po.elL) + " L" + P(po.haL) +
      " M" + P(po.hipR) + " L" + P(po.knR) + " L" + P(po.ftR) + " M" + P(po.hipL) + " L" + P(po.knL) + " L" + P(po.ftL) +
      " M" + P(po.shR) + " L" + P(po.shL) + " M" + P(po.hipR) + " L" + P(po.hipL);
    var c = T(hc);
    return { d: d, cx: c[0], cy: c[1], r: hr * s, w: fat * s };
  }

  // ------------------------------------------------------------------ doors
  var maskN = 0;
  function Door(parent, o) {
    // o: {s, holePose, text, font, textColor, rim, plaqueSize}
    var s = o.s, W = doorW(s), H = doorH(s), id = "dm" + (maskN++);
    var outer = el("g", {}, parent);
    var body = el("g", {}, outer);           // gets the fall transform
    var sil = silhouette(o.holePose, s, 38, 0);
    var mask = el("mask", { id: id, maskUnits: "userSpaceOnUse", x: -W, y: -H - 40, width: W * 2, height: H + 80 }, body);
    el("rect", { x: -W, y: -H - 40, width: W * 2, height: H + 80, fill: "#fff" }, mask);
    var mk = el("g", { stroke: "#000", fill: "#000", "stroke-linecap": "round", "stroke-linejoin": "round" }, mask);
    el("path", { d: sil.d, fill: "none", "stroke-width": r1(sil.w) }, mk);
    el("circle", { cx: r1(sil.cx), cy: r1(sil.cy), r: r1(sil.r + sil.w * 0.42) }, mk);
    var ink = el("g", { filter: "url(#boil)" }, body);
    var masked = el("g", { mask: "url(#" + id + ")" }, ink);
    el("path", { d: IT.inkPath([[-W / 2, 0], [-W / 2, -H], [W / 2, -H], [W / 2, 0]], { step: 40, wobble: 1.2, seed: 5 + maskN }) + " Z", fill: PANEL, stroke: "none" }, masked);
    // hatching
    var cpid = id + "c", cpe = el("clipPath", { id: cpid }, body);
    el("rect", { x: -W / 2, y: -H, width: W, height: H }, cpe);
    var hatch = el("g", { stroke: INK, "stroke-width": 1.3, opacity: 0.22, "stroke-linecap": "round", "clip-path": "url(#" + cpid + ")" }, masked);
    var R = IT.rng(40 + maskN);
    for (var hx = -W / 2 - H; hx < W / 2 + 2; hx += 15 * Math.max(0.7, s)) {
      var x0 = hx, y0 = 0, x1 = hx + H, y1 = -H;
      el("path", { d: "M" + r1(x0) + " " + r1(y0) + " L" + r1(x1) + " " + r1(y1) }, hatch);
    }
    // the rim of the hole (ink, or blue for the self)
    var rim = el("g", { stroke: o.rim || INK, fill: "none", "stroke-linecap": "round", "stroke-linejoin": "round" }, masked);
    el("path", { d: sil.d, "stroke-width": r1(sil.w + 8) }, rim);
    el("circle", { cx: r1(sil.cx), cy: r1(sil.cy), r: r1(sil.r + sil.w * 0.42 + 0.1), "stroke-width": 8, fill: "none" }, rim);
    // frame
    el("path", { d: IT.inkPath([[-W / 2, 2], [-W / 2, -H], [W / 2, -H], [W / 2, 2]], { step: 36, wobble: 1.6, seed: 9 + maskN }), fill: "none", stroke: INK, "stroke-width": 5, "stroke-linecap": "round", "stroke-linejoin": "round" }, ink);
    el("path", { d: IT.inkPath([[-W / 2 + 16 * s, -6], [-W / 2 + 16 * s, -H + 16 * s], [W / 2 - 16 * s, -H + 16 * s], [W / 2 - 16 * s, -6]], { step: 40, wobble: 1.2, seed: 19 + maskN }), fill: "none", stroke: INK, "stroke-width": 1.8, opacity: 0.6 }, ink);
    el("circle", { cx: r1(W / 2 - 34 * s), cy: r1(-H * 0.45), r: r1(8 * Math.max(0.7, s)), fill: INK }, ink);
    // plaque (hangs from the top on two strings)
    var plq = el("g", {}, body);
    var size = o.plaqueSize || 46;
    var tx = textG(o.text, o.font || "wenkai", size, { color: o.textColor || INK, colorAt: o.colorAt });
    var pw = Math.max(tx.w + size * 1.1, 120), ph = size * 1.55, pyTop = -H - 30 - ph;
    var plqInk = el("g", { filter: "url(#boil)" }, plq);
    el("path", { d: "M" + r1(-pw * 0.32) + " " + r1(-H) + " L" + r1(-pw * 0.36) + " " + r1(pyTop + 6) + " M" + r1(pw * 0.32) + " " + r1(-H) + " L" + r1(pw * 0.36) + " " + r1(pyTop + 6), stroke: INK, "stroke-width": 2.2, fill: "none" }, plqInk);
    el("path", { d: IT.inkPath([[-pw / 2, pyTop], [pw / 2, pyTop], [pw / 2, pyTop + ph], [-pw / 2, pyTop + ph], [-pw / 2, pyTop]], { step: 30, wobble: 1.3, seed: 31 + maskN }), fill: "#fbf8f2", stroke: INK, "stroke-width": 3.2, "stroke-linejoin": "round" }, plqInk);
    tx.g.setAttribute("transform", "translate(0," + r1(pyTop + ph / 2) + ")");
    plqInk.appendChild(tx.g);
    // dust (on fall)
    var dust = el("g", { stroke: INK, "stroke-width": 2.4, fill: "none", "stroke-linecap": "round", opacity: 0 }, outer);
    var dl = [];
    [-1, 1].forEach(function (sg) { for (var i = 0; i < 3; i++) dl.push(el("path", {}, dust)); });
    // speed lines (slide in)
    var spd = el("g", { stroke: INK, "stroke-width": 2.6, "stroke-linecap": "round", opacity: 0 }, outer);
    [0.3, 0.5, 0.72].forEach(function (k, i) { el("path", { d: "M" + r1(W / 2 + 30) + " " + r1(-H * k) + " l" + (80 + i * 40) + " 0" }, spd); });
    return { outer: outer, body: body, plq: plq, glyphs: tx.glyphs, W: W, H: H, pyTop: pyTop, ph: ph, dust: dust, dl: dl, spd: spd, s: s };
  }
  // state: {x, fall(0..1+), plaqueRot, show, writeK, dustK, speedK, squash}
  function drawDoor(D, st) {
    D.outer.style.opacity = st.show ? 1 : 0;
    if (!st.show) return;
    var f = clamp(st.fall || 0, 0, 1.2);
    var sy = 1 - 0.9 * Math.min(1, f) + (f > 1 ? 0 : 0), sq = st.squash || 0;
    D.outer.setAttribute("transform", "translate(" + r1(st.x) + "," + GROUND + ")");
    D.body.setAttribute("transform", "rotate(" + r1(st.rot || 0) + ") scale(" + r1((1 + sq * 0.5) * 1000) / 1000 + "," + r1((sy - sq) * 1000) / 1000 + ")");
    D.body.style.opacity = f >= 1 ? 0.78 : 1;
    D.plq.setAttribute("transform", "rotate(" + r1(st.plaqueRot || 0) + " 0 " + r1(-D.H) + ")");
    var wk = st.writeK == null ? 1 : st.writeK;
    D.glyphs.forEach(function (gl, i) { var k = clamp(wk * (D.glyphs.length + 2) - i, 0, 1); gl.el.style.opacity = k; });
    // dust
    var dk = st.dustK || 0;
    D.dust.style.opacity = dk > 0 && dk < 1 ? 1 - dk : 0;
    if (dk > 0 && dk < 1) {
      var W = D.W, e = eout(dk);
      D.dl.forEach(function (p, i) {
        var sg = i < 3 ? -1 : 1, j = i % 3, ang = (0.3 + j * 0.32);
        var x0 = sg * (W / 2 + 6 + e * 30), y0 = -8 - j * 9 - e * 14, L = 18 + e * 26;
        p.setAttribute("d", "M" + r1(x0 + sg * e * 40 * Math.cos(ang)) + " " + r1(y0 - e * 20 * Math.sin(ang)) + " q" + r1(sg * L * 0.5) + " " + r1(-L * 0.4) + " " + r1(sg * L) + " " + r1(-L * 0.1));
      });
    }
    D.spd.style.opacity = st.speedK || 0;
  }

  // ------------------------------------------------------------------ build cast
  var hero = { back: Puppet(L.heroBack), front: Puppet(L.heroFront) };
  // story doors
  DOORS.forEach(function (d, i) {
    var hole = deformFront(STAND, d.target);
    d.D = Door(L.doors, { s: d.s, holePose: hole, text: d.text, font: "wenkai", plaqueSize: 46 });
    d.op = Puppet(L.openers, { color: GRAY, kind: d.opener });
    var lab = textG(d.label, "wenkai", 40, { color: GRAY });
    d.lab = el("g", {}, L.openers); d.lab.appendChild(lab.g);
  });
  OWN.D = Door(L.doors, { s: 1, holePose: STAR, text: "我", font: "longcang", textColor: BLUE, rim: BLUE, plaqueSize: 60 });
  HELP.D = Door(L.doors, { s: 1, holePose: deformFront(STAND, HELP_TARGET), text: "帮个忙？", font: "wenkai", plaqueSize: 46 });
  HELP.op = Puppet(L.openers, { color: GRAY });
  // a stone step by his own door — where he sits down
  var STONE_X = END_X + 2;
  var stone = el("g", { filter: "url(#boil)", opacity: 0 }, L.doorsBack);
  (function () {
    var w2 = 88, h2 = 226, x = STONE_X, y = GROUND;
    el("path", { d: IT.inkPath([[x - w2, y], [x - w2 - 4, y - h2 + 26], [x - w2 + 22, y - h2], [x + w2 - 20, y - h2 - 3], [x + w2 + 2, y - h2 + 24], [x + w2, y]], { step: 22, wobble: 1.6, seed: 61 }), fill: PANEL, stroke: INK, "stroke-width": 4.2, "stroke-linejoin": "round" }, stone);
    var hg = el("g", { stroke: INK, "stroke-width": 1.4, opacity: 0.25 }, stone);
    for (var i = 0; i < 9; i++) el("path", { d: "M" + r1(x - w2 + 10 + i * 20) + " " + (y - 6) + " l" + 26 + " -" + 46 }, hg);
  })();

  // childhood: the blue outline of "me" (a thin ring around the 大 silhouette — the same rim his own door will have)
  var childStar = el("g", { opacity: 0 }, L.fx);
  (function () {
    var sil = silhouette(STAR, DOORS[0].s, 38, 0);
    var m = el("mask", { id: "csMask", maskUnits: "userSpaceOnUse", x: -600, y: -900, width: 1200, height: 1200 }, childStar);
    el("path", { d: sil.d, fill: "none", stroke: "#fff", "stroke-width": r1(sil.w + 7), "stroke-linecap": "round", "stroke-linejoin": "round" }, m);
    el("circle", { cx: r1(sil.cx), cy: r1(sil.cy), r: r1(sil.r + sil.w * 0.42 + 3.5), fill: "#fff" }, m);
    el("path", { d: sil.d, fill: "none", stroke: "#000", "stroke-width": r1(sil.w), "stroke-linecap": "round", "stroke-linejoin": "round" }, m);
    el("circle", { cx: r1(sil.cx), cy: r1(sil.cy), r: r1(sil.r + sil.w * 0.42), fill: "#000" }, m);
    var ink = el("g", { filter: "url(#boil)" }, childStar);
    el("rect", { x: -600, y: -900, width: 1200, height: 1200, fill: BLUE, mask: "url(#csMask)" }, ink);
    childStar.sil = sil;
  })();
  var csLabel = textG("我", "longcang", 92, { color: BLUE }); childStar.appendChild(csLabel.g);

  // reply balloons (one per door + the help door has none — he doesn't even answer)
  function Balloon(text) {
    var g = el("g", { opacity: 0 }, L.fx);
    var ink = el("g", { filter: "url(#boil)" }, g);
    var tx = textG(text, "longcang", 74, { color: INK, colorAt: function (i, ch) { return (ch === "都" || ch === "行") ? RED : null; } });
    var w = tx.w + 80, h = 118;
    el("path", { d: IT.inkPath([[-w / 2 + 30, -h / 2], [w / 2 - 30, -h / 2 - 3], [w / 2, -h / 2 + 30], [w / 2 + 2, h / 2 - 30], [w / 2 - 30, h / 2], [w / 2 - 34, h / 2 + 2], [w / 2 - 4, h / 2 + 44], [w / 2 - 70, h / 2 + 2], [-w / 2 + 30, h / 2 + 1], [-w / 2, h / 2 - 30], [-w / 2 - 2, -h / 2 + 28], [-w / 2 + 30, -h / 2]], { step: 18, wobble: 1.1, seed: 77 }), fill: "#fbf8f2", stroke: INK, "stroke-width": 3.2, "stroke-linejoin": "round" }, ink);
    ink.appendChild(tx.g);
    return { g: g, glyphs: tx.glyphs, w: w, h: h };
  }
  DOORS.forEach(function (d) { d.bal = Balloon(d.reply); });

  // ------------------------------------------------------------------ HUD (screen-fixed): captions, age tag, title, end card
  var hudInk = el("g", { filter: "url(#boil2)" }, HUD);
  var CAPS = TL.captions.map(function (c) {
    var t = textG(c.text, "wenkai", 58, { color: INK, track: 0.04 });
    var g = el("g", { transform: "translate(960,978)", opacity: 0 }, hudInk); g.appendChild(t.g);
    return { c: c, g: g, glyphs: t.glyphs };
  });
  var ageG = el("g", { transform: "translate(118,118)", opacity: 0 }, hudInk);
  var ageCircle = el("path", { d: IT.inkPath(circlePts(0, 0, 64, 22), { step: 14, wobble: 1.4, seed: 4 }), fill: "none", stroke: INK, "stroke-width": 2.6 }, ageG);
  var AGE_T = {};
  ["6岁", "12岁", "22岁", "26岁", "29岁"].forEach(function (a) { var t = textG(a, "longcang", 58, { color: INK }); t.g.style.opacity = 0; ageG.appendChild(t.g); AGE_T[a] = t.g; });
  function circlePts(cx, cy, r, n) { var o = []; for (var i = 0; i <= n; i++) { var a = -Math.PI / 2 + (i / n) * Math.PI * 2.08; o.push([cx + Math.cos(a) * r * (1 + 0.03 * Math.sin(i * 1.7)), cy + Math.sin(a) * r]); } return o; }

  // title + subtitle
  var titleG = el("g", { transform: "translate(960,470)", opacity: 0 }, HUD);
  var titleInk = el("g", { filter: "url(#bleed)", mask: "url(#wipeMask)" }, titleG);
  var titleT = textG("都行", "msz", 330, { color: INK, track: 0.02 }); titleInk.appendChild(titleT.g);
  var seal = el("g", { transform: "translate(318,-118) rotate(4)", opacity: 0 }, titleG);
  el("rect", { x: -34, y: -34, width: 68, height: 68, rx: 6, fill: RED }, seal);
  var sealT = textG("我", "longcang", 52, { color: PAPER }); sealT.g.setAttribute("transform", "translate(0,0)"); seal.appendChild(sealT.g);
  var subG = el("g", { transform: "translate(960,700)", opacity: 0 }, hudInk);
  var subT = textG("一个人，是怎么变成别人的", "wenkai", 46, { color: "#6d675d", track: 0.12 }); subG.appendChild(subT.g);
  var wipeMask = document.getElementById("wipePath");
  var qG = el("g", { transform: "translate(960,760)", opacity: 0 }, hudInk);
  var qT = textG("你上一次说“都行”，是什么时候？", "wenkai", 46, { color: "#6d675d", track: 0.06 }); qG.appendChild(qT.g);
  // rewind marks ◀◀
  var rwG = el("g", { transform: "translate(1770,118)", opacity: 0 }, hudInk);
  el("path", { d: "M-46 0 L0 -28 L0 28 Z M4 0 L50 -28 L50 28 Z", fill: INK }, rwG);

  // ------------------------------------------------------------------ world-time mapping (hook = flash-forward, rewind = scrub back)
  var RW = Bt.rewind; // [6.4, 8]
  var HOOK_OFFSET = Bt.own_bumps[0] - Bt.hook_bumps[0];
  function worldBeat(b) {
    if (b < RW[0]) return b + HOOK_OFFSET;
    if (b < RW[1]) {
      var tq = Math.floor((b - RW[0]) * BEAT * 12) / (12 * BEAT); // stepped @12 fps (stop-trick)
      var k = tq / (RW[1] - RW[0]);
      return lerp(RW[0] + HOOK_OFFSET, 12.2, eio(clamp(k * 1.05, 0, 1)));
    }
    if (b < 12) return 11.9; // title: blank page before the ground is drawn
    return b;
  }

  // ------------------------------------------------------------------ clip sampling
  function clipFrame(clip, i, loopEnd) {
    var n = loopEnd || clip.frames.length;
    i = Math.floor(i);
    i = ((i % n) + n) % n;
    return clip.frames[i];
  }
  function walkPose(b, w) { // b in beats, w = walk segment
    var lt = (b - w[0]) * BEAT;
    var fr = clipFrame(WALK, 4 + lt * WALK.fps, WALK_LOOP);
    return { pose: fr, gy: WALK.groundY };
  }
  function starPose(b) {
    // jumping jacks re-timed so each 大 apex lands on a beat: 33 clip frames = 2 beats
    var a = Bt.star_apex, fz = Bt.star_freeze, rate = 33 / (2 * BEAT);
    var f;
    if (b < fz[0]) f = 54 + (b - a[1]) * BEAT * rate;
    else if (b < fz[1]) f = 54;
    else f = 54 + (b - fz[1]) * BEAT * (21 / ((Bt.star_jump[1] - fz[1]) * BEAT));
    f = clamp(f, 1, 75);
    return SJ[Math.floor(f)];
  }

  // ------------------------------------------------------------------ hero state at world beat w
  function breath(b, amp) { return amp * Math.sin((2 * Math.PI * b) / 4); }
  function withBreath(p, b, amp) { var o = cp(p), d = breath(b, amp); mv(o, ["chest", "neck", "head", "shR", "shL", "elR", "elL", "haR", "haL"], 0, -d); return o; }

  function scarsAt(w) {
    // returns {D, phase info}
    var D = {}, i, d;
    for (i = 0; i < DOORS.length; i++) {
      d = DOORS[i];
      if (w < d.contort[0]) return { D: d.before, door: d, mode: "pre" };
      if (w < d.step) {
        // stepped contortion: each creak beat moves one notch (overshoot spring)
        var n = d.creaks.length, k = 0;
        d.creaks.forEach(function (cb, j) { k += OVER(seg(w, cb, cb + 0.42)) / n; });
        if (w >= d.contort[1]) k = 1;
        return { D: mixD(d.before, d.target, k), door: d, mode: w >= d.capture - 0.5 ? "captured" : "contort" };
      }
      if (w < d.step + 1.2) return { D: mixD(d.target, d.after, OVER(seg(w, d.step, d.step + 0.9))), door: d, mode: "spring" };
    }
    return { D: SCARS, door: null, mode: "after" };
  }

  function heroState(w) {
    var s = heroScale(w), x = heroX(w), st = { s: s, x: x, hk: headK(s), face: { smile: 0, look: 0 }, layer: "front", reveal: 1, flip: false };
    var D = scarsAt(w), pose, gy = null, side = false;
    // expression slides from a child's smile to nothing
    var smileBase = w < 20 ? 0.9 : w < 36 ? 0.45 : w < 48 ? 0.15 : w < 68 ? 0 : -0.15;
    st.face.smile = smileBase;
    if (w < Bt.child_draw) { st.reveal = 0; pose = STAND; }
    else if (w < Bt.star_jump[0]) {
      st.reveal = seg(w, Bt.child_draw + 0.2, Bt.child_draw + 2.6); pose = withBreath(STAND, w, 2); st.face.smile = 1;
    } else if (w < Bt.star_jump[1]) {
      var sp = starPose(w); pose = sp; gy = CL.star_jump.groundY; st.face.smile = 1.25; st.face.lookY = -0.6;
    } else if (w < DOORS[0].arrive) {
      pose = lerpPose(SJ[75], STAND, eio(seg(w, Bt.star_jump[1], DOORS[0].arrive))); st.face.smile = 1;
    } else if (w < Bt.own_arrive - 0.01 || w >= Bt.help_arrive) {
      pose = null;
    }
    if (pose) { st.pose = pose; st.gy = gy; return st; }

    // ---- story section (doors, walks, the end)
    var wk = walkingAt(w);
    var turnIn = null;
    // walking with a turn at each end
    DOORS.forEach(function (d) { if (d.walk && w >= d.walk[0] && w < d.walk[1]) turnIn = d.walk; });
    if (w >= Bt.own_walk[0] && w < Bt.own_walk[1]) turnIn = Bt.own_walk;
    if (w >= Bt.exit_walk[0]) turnIn = [Bt.exit_walk[0], Bt.exit_walk[1] + 40];
    if (turnIn) {
      var tA = turnIn[0], tB = turnIn[1];
      var front = deformFront(withBreath(STAND, w, 1.5), D.D);
      var wl = [tA + 0.4, tB - 0.4];
      var sideP = deformSide(walkPose(clamp(w, wl[0], wl[1]), wl).pose, D.D);
      var k = Math.min(seg(w, tA, tA + 0.4), 1 - seg(w, tB - 0.4, tB));
      k = eio(k);
      pose = lerpPose(front, sideP, k); gy = lerp(footY(front), WALK.groundY, k);
      st.face.side = k > 0.5; st.face.look = 1;
      st.pose = pose; st.gy = gy; return st;
    }
    if (w < Bt.own_arrive - 0.01) {
      // standing at a door
      var d = D.door, P = deformFront(withBreath(STAND, w, D.mode === "captured" ? 0 : 1.6), D.D);
      if (d && D.mode !== "after") {
        if (w >= d.arrive + 0.4 && w < d.capture - 0.5) st.face.look = 0.9;           // eyes on the door
        if (w >= d.plaque && w < d.reply_at) st.face.lookY = -0.8;                     // reading the plaque
        if (D.mode === "captured") st.layer = "back";
        if (w >= d.step && w < d.step + 1.0) { var e = Math.sin(Math.PI * seg(w, d.step, d.step + 0.5)); st.y = 8 * e; st.sc = 1 + 0.035 * e; }
        if (w >= d.reply_at && w < d.reply_at + 0.5) st.face.smile = Math.max(st.face.smile, 0.2);
      }
      if (w >= 79 && w < 92) { st.face.look = -1; } // the reveal: he looks back at the road
      st.pose = P; return st;
    }
    // ---- the own door: strain → bump → sit → (help door) stand → twist → through
    var base = deformFront(withBreath(STAND, w, 1.4), SCARS);
    st.face.smile = -0.25;
    var st0 = Bt.own_strain[0], st1 = Bt.own_bumps[1] + 0.5;
    if (w < st0) { st.pose = base; st.face.look = w > Bt.own_arrive + 0.3 ? 0.8 : 0; st.face.lookY = w > 95.6 ? -0.5 : 0.4; return st; }
    if (w < st1) {
      // trying to open up into the 大 the door is cut for — the scars won't let him
      var want = deformFront(STAR, { g: SCARS.g, hd: SCARS.hd, q: SCARS.q, t: SCARS.t, sk: SCARS.sk });
      var k2 = OVER(seg(w, st0, st0 + 1.2)) * 0.78;
      var P2_ = lerpPose(base, want, k2);
      var tr = Math.sin(w * BEAT * 2 * Math.PI * 11) * 3 * seg(w, st0 + 0.6, st0 + 1.4) * (1 - seg(w, Bt.own_bumps[1], st1));
      mv(P2_, ["haR", "haL", "elR", "elL"], 0, tr);
      // knocked back by each bump
      Bt.own_bumps.forEach(function (bb) { var dt = (w - bb) * BEAT; if (dt > 0) mv(P2_, UPPER, -wob(dt, 10, 3, 6), 0); });
      st.pose = P2_; st.face.look = 0.7; st.face.lookY = -0.4; st.face.smile = -0.1;
      return st;
    }
    var sitA = Bt.sit[0], sitB = Bt.sit[1];
    if (w < sitA) { // slump, then turn into profile
      var slump = deformFront(withBreath(STAND, w, 1), addD(SCARS, { hd: 0.4 }));
      var wantS = deformFront(STAR, { g: SCARS.g, hd: SCARS.hd, q: SCARS.q, t: SCARS.t, sk: SCARS.sk });
      var k3 = eout(seg(w, st1, st1 + 0.8));
      var Pp = lerpPose(lerpPose(base, wantS, 0.78), slump, k3);
      var kt = eio(seg(w, sitA - 0.5, sitA));
      var sideStand = deformSide(SIT.frames[96], SCARS);
      st.pose = lerpPose(Pp, sideStand, kt); st.gy = lerp(footY(Pp), SIT.groundY, kt); st.face.side = kt > 0.5; st.face.lookY = 0.6; st.face.smile = -0.3;
      return st;
    }
    if (w < Bt.help_arrive) { // sit down (mocap) and stay
      var fi = clamp(96 + (w - sitA) * BEAT * 30, 96, 150);
      st.pose = deformSide(SIT.frames[Math.floor(fi)], SCARS); st.gy = SIT.groundY; st.face.side = true; st.face.lookY = 0.7; st.face.smile = -0.3;
      return st;
    }
    var hs = Bt.help_stand;
    if (w < hs[1]) { // up at once (the same mocap, run backwards, fast)
      var fj = lerp(150, 96, eout(seg(w, hs[0], hs[1])));
      st.pose = deformSide(SIT.frames[Math.floor(fj)], SCARS); st.gy = SIT.groundY; st.face.side = true; st.face.smile = 0;
      return st;
    }
    if (w < Bt.help_twist) { // turn to face the help door
      var kf = eio(seg(w, hs[1], Bt.help_twist));
      var fr0 = deformSide(SIT.frames[96], SCARS);
      st.pose = lerpPose(fr0, base, kf); st.gy = lerp(SIT.groundY, footY(base), kf); st.face.side = kf < 0.5; st.face.look = -0.8; st.face.smile = 0;
      return st;
    }
    if (w < Bt.help_step + 1.0) { // one practised twist — and he already fits
      var kk = OVER(seg(w, Bt.help_twist, Bt.help_twist + 0.36));
      st.pose = deformFront(withBreath(STAND, w, w >= Bt.help_capture - 0.5 && w < Bt.help_step ? 0 : 1), mixD(SCARS, HELP_TARGET, w < Bt.help_step ? kk : 1 - SETTLE(seg(w, Bt.help_step, Bt.help_step + 0.8)) * 0.4));
      st.face.smile = 0.12; st.face.look = w < Bt.help_capture ? -0.6 : 0;
      if (w >= Bt.help_capture - 0.5 && w < Bt.help_step) st.layer = "back";
      if (w >= Bt.help_step) { var e2 = Math.sin(Math.PI * seg(w, Bt.help_step, Bt.help_step + 0.5)); st.y = 8 * e2; st.sc = 1 + 0.035 * e2; }
      return st;
    }
    st.pose = base; return st;
  }

  // ------------------------------------------------------------------ doors / openers state at world beat w
  function storyDoorState(d, w) {
    var st = { show: w >= d.arrive - 1.05, x: d.bx, plaqueRot: 0, writeK: seg(w, d.plaque, d.plaque + 0.12 * Array.from(d.text).length / BEAT * 0.6 + 0.4) };
    if (!st.show) return st;
    var a = d.arrive;
    if (w < a) { var k = seg(w, a - 1, a); st.x = d.bx + 1500 * (1 - eout(k)); st.speedK = k < 0.95 ? 0.7 : 0; }
    var dt = (w - a) * BEAT;
    st.rot = wob(dt, d.soft_arrive ? 0.6 : 1.6, 2.6, 5);
    st.squash = dt > 0 ? Math.max(0, 0.05 * Math.exp(-dt * 14) * Math.cos(dt * 40)) : 0;
    st.plaqueRot = wob(dt, 9, 1.3, 2.4);
    if (w >= d.capture - 0.5) {
      var kc = OVER(seg(w, d.capture - 0.5, d.capture));
      st.x = lerp(d.bx, d.x, kc);
      st.plaqueRot += wob((w - d.capture) * BEAT, -7, 1.3, 2.4);
      st.speedK = w < d.capture ? 0.5 : 0;
    }
    if (w >= d.fall - 0.45) {
      var kf = ein(seg(w, d.fall - 0.45, d.fall));
      var bounce = w > d.fall ? Math.abs(wob((w - d.fall) * BEAT, 0.12, 3, 7)) : 0;
      st.fall = kf - bounce;
      st.dustK = seg(w, d.fall, d.fall + 1.0);
      st.plaqueRot = 0;
    }
    return st;
  }
  function openerState(d, w) {
    var st = { show: w >= d.arrive + 0.1, x: d.ox, s: 0.8, reveal: seg(w, d.arrive + 0.1, d.arrive + 1.2) };
    var wv = null;
    if (w >= d.arrive + 0.6 && w < d.arrive + 3.0) wv = (w - d.arrive - 0.6);
    if (w >= 80.6 && w < 90.6) wv = (w - 80.6) + DOORS.indexOf(d) * 0.7;
    var pose = STAND;
    if (wv != null) pose = clipFrame(WAVE, 6 + wv * BEAT * WAVE.fps, WAVE.frames.length);
    st.pose = pose; st.gy = wv != null ? WAVE.groundY : null;
    return st;
  }

  // ------------------------------------------------------------------ camera
  var REV = (function () {
    var x0 = DOORS[0].x - 300, x1 = DOORS[DOORS.length - 1].ox + 200;
    var z = 1920 / ((x1 - x0) * 1.04);
    return { cx: (x0 + x1) / 2, z: z, cy: GROUND - 200 / z };
  })();
  function camAt(w, b) {
    var s = heroScale(w), z = zFollow(s), x = heroX(w) + doorW(s) * 0.62;
    if (w < Bt.child_draw + 1 && w < 20) { x = heroX(w) + 0; }
    if (w < 20) { var k0 = seg(w, Bt.star_jump[1] - 0.4, 20); x = lerp(heroX(w), heroX(w) + doorW(s) * 0.62, eio(k0)); }
    var cx = x, cz = z;
    var cy = GROUND - 320 / cz;
    // help door comes from behind (left): the frame slides left to take it in
    if (w >= Bt.help_whoosh - 0.5 && w < Bt.exit_walk[0]) cx = lerp(cx, END_X, eio(seg(w, Bt.help_whoosh - 0.5, Bt.help_arrive)));
    // end: the camera stops following when he leaves, and drifts toward his own door
    if (w >= Bt.exit_walk[0]) {
      var k1 = eio(seg(w, Bt.exit_walk[0], Bt.exit_walk[0] + 3));
      cx = lerp(END_X, OWN.bx, k1);
      cz = 1 + 0.16 * eio(seg(w, Bt.exit_walk[0] + 2, Bt.end_title));
      cy = GROUND - 320 / cz - 60 * eio(seg(w, Bt.exit_walk[0] + 2, Bt.end_title));
    }
    // the reveal: pull back to see the whole road
    var rv = Math.min(eio(seg(w, Bt.reveal_zoom_out[0], Bt.reveal_zoom_out[1])), 1 - eio(seg(w, Bt.reveal_zoom_in[0], Bt.reveal_zoom_in[1])));
    if (rv > 0) {
      var zr = 1 / lerp(1 / cz, 1 / REV.z, rv);
      cx = lerp(cx, REV.cx, rv); cz = zr; cy = lerp(cy, REV.cy, rv);
    }
    // hand-held breath (very small)
    cx += 2.4 * Math.sin(b * BEAT * 0.83) + 1.2 * Math.sin(b * BEAT * 2.1 + 1);
    cy += 1.8 * Math.sin(b * BEAT * 0.61 + 2);
    return { cx: cx, cy: cy, z: cz };
  }

  // ------------------------------------------------------------------ RENDER
  function render(t) {
    var b = t / BEAT, w = worldBeat(b);
    var inRewind = b >= RW[0] && b < RW[1];
    var boilStep = inRewind ? Math.floor(t * 24) : Math.floor(t * 12);
    turb.setAttribute("seed", 1 + (boilStep % 97));
    turb2.setAttribute("seed", 3 + (Math.floor(t * 8) % 89));

    // world visibility
    var worldOn = !(b >= RW[1] && b < 12) && !(b >= Bt.end_title + 0.6);
    var worldFade = b >= Bt.end_title - 0.4 ? 1 - seg(b, Bt.end_title - 0.4, Bt.end_title + 0.6) : 1;
    cam.style.opacity = worldOn ? worldFade : 0;

    var C = camAt(w, b), jx = 0, jy = 0;
    if (inRewind) { var R = IT.rng(boilStep + 5); jx = (R() - 0.5) * 26; jy = (R() - 0.5) * 10; }
    cam.setAttribute("transform", "translate(" + r1(960 + jx) + "," + r1(560 + jy) + ") scale(" + (Math.round(C.z * 10000) / 10000) + ") translate(" + r1(-C.cx) + "," + r1(-C.cy) + ")");

    // ground draws itself at 12
    var gk = seg(w, Bt.child_draw - 0.1, Bt.child_draw + 1.6);
    groundPath.style.strokeDasharray = r1(groundLen * 1.02) + " " + r1(groundLen * 1.1);
    groundPath.style.strokeDashoffset = r1(groundLen * 1.02 * (1 - eout(gk)));
    ticks.style.opacity = 0.55 * seg(w, Bt.child_draw + 1, Bt.child_draw + 2);

    // hero
    var H = heroState(w);
    var z = C.z;
    var stH = { x: H.x, ground: GROUND + (H.y || 0), s: H.s * (H.sc || 1), hk: H.hk, sw: 7.2, z: z, face: H.face, reveal: H.reveal, groundY: H.gy, flip: H.flip };
    drawPuppet(hero.front, H.pose, stH); drawPuppet(hero.back, H.pose, stH);
    hero.front.g.style.opacity = H.layer === "front" ? 1 : 0;
    hero.back.g.style.opacity = H.layer === "back" ? 1 : 0;
    var heroOn = w >= Bt.child_draw && !(w >= Bt.exit_walk[1] + 3);
    if (!heroOn) { hero.front.g.style.opacity = 0; hero.back.g.style.opacity = 0; }

    // childhood blue outline
    var fz = Bt.star_freeze;
    if (w >= fz[0] && w < fz[1] + 1.2) {
      var sil = childStar.sil, kd = OVER(seg(w, fz[0], fz[0] + 0.5));
      var lift = (SJ[54].rootY || 0), sc0 = 1.06 - 0.06 * clamp(kd, 0, 1.2);
      childStar.setAttribute("transform", "translate(" + r1(heroX(fz[0])) + "," + r1(GROUND + lift * DOORS[0].s) + ") scale(" + r1(sc0 * 1000) / 1000 + ")");
      childStar.style.opacity = Math.min(clamp(kd, 0, 1), 1 - seg(w, fz[1] + 0.3, fz[1] + 1.1));
      csLabel.g.setAttribute("transform", "translate(" + r1(sil.cx + 150) + "," + r1(sil.cy - 30) + ")");
      csLabel.g.style.opacity = seg(w, fz[0] + 0.4, fz[0] + 0.8);
    } else childStar.style.opacity = 0;

    // story doors + openers
    DOORS.forEach(function (d, i) {
      var ds = storyDoorState(d, w);
      drawDoor(d.D, ds);
      var os = openerState(d, w);
      var past = Math.max(seg(w, d.fall + 2, d.fall + 4) * (1 - seg(w, 80, 81.2)), seg(w, 91, 92.5));
      d.op.g.style.opacity = os.show ? 1 - 0.68 * past : 0;
      if (os.show) drawPuppet(d.op, os.pose, { x: os.x, ground: GROUND - 30, s: os.s, hk: 1, sw: 5.6, z: z, face: { smile: 0.9, look: -0.8 }, reveal: os.reveal, groundY: os.gy });
      var labOn = Math.min(seg(w, 81.5 + i * 0.25, 82.2 + i * 0.25), 1 - seg(w, 90.2, 90.8));
      d.lab.style.opacity = labOn;
      d.lab.setAttribute("transform", "translate(" + r1(os.x) + "," + r1(GROUND + 70 / REV.z * 0.5) + ") scale(" + r1(1 / REV.z * 0.95 * 100) / 100 + ")");
      // the reply balloon
      var bl = d.bal, bEnd = Math.min(d.contort[0] + 1.2, d.capture - 0.7), bo = Math.min(OVER(seg(w, d.reply_at, d.reply_at + 0.35)), 1 - seg(w, bEnd, bEnd + 0.4));
      if (d.id === "d5") bo = Math.min(OVER(seg(w, d.reply_at, d.reply_at + 0.5)), 1 - seg(w, d.contort[0] + 0.9, d.contort[0] + 1.5));
      bl.g.style.opacity = clamp(bo, 0, 1);
      if (bo > 0.001) {
        var s = d.s, zf = zFollow(s), hx = heroX(w), hy = GROUND - (footY(STAND) - STAND.head[1] + 44 * headK(s)) * s;
        var bsc = clamp(bo, 0, 1.2) / zf;
        bl.g.setAttribute("transform", "translate(" + r1(hx - (bl.w * 0.5 - 6) / zf) + "," + r1(hy - 100 / zf) + ") scale(" + r1(bsc * 1000) / 1000 + ")");
        bl.glyphs.forEach(function (gl, j) { gl.el.style.opacity = clamp((w - d.reply_at) / 0.12 - j * 0.6, 0, 1); });
      }
    });
    // own door
    var ow = { show: w >= Bt.own_arrive - 1.05, x: OWN.bx };
    if (ow.show) {
      var oa = Bt.own_arrive;
      if (w < oa) ow.x = OWN.bx + 1500 * (1 - eout(seg(w, oa - 1, oa)));
      var dto = (w - oa) * BEAT; ow.rot = wob(dto, 0.8, 2.4, 5); ow.plaqueRot = wob(dto, 9, 1.3, 2.4);
      ow.speedK = w < oa - 0.05 ? 0.6 : 0;
      // each try: it slides at him, hits, springs back
      Bt.own_bumps.forEach(function (bb) {
        var go = seg(w, bb - 0.42, bb), back = seg(w, bb, bb + 0.42);
        var touch = OWN.bx - 150;
        if (w >= bb - 0.42 && w < bb + 0.42) ow.x = w < bb ? lerp(OWN.bx, touch, ein(go)) : lerp(touch, OWN.bx, eout(back));
        var dtb = (w - bb) * BEAT; if (dtb > 0) { ow.rot += wob(dtb, 2.4, 3, 5); ow.plaqueRot += wob(dtb, 10, 1.3, 2.2); }
      });
      // he walks past it at the end; the plaque swings in his wake
      var pass = Bt.exit_walk[0] + 1.6; var dtp = (w - pass) * BEAT; if (dtp > 0) ow.plaqueRot += wob(dtp, 5, 1.1, 1.6);
      ow.writeK = 1;
    }
    drawDoor(OWN.D, ow);
    stone.style.opacity = ow.show ? seg(w, Bt.own_arrive - 0.2, Bt.own_arrive + 0.4) : 0;
    // help door (slides in from behind him — from the left)
    var hw = { show: w >= Bt.help_arrive - 1.05, x: HELP.bx };
    if (hw.show) {
      var ha = Bt.help_arrive;
      if (w < ha) { hw.x = HELP.bx - 1500 * (1 - eout(seg(w, ha - 0.75, ha))); hw.speedK = 0; }
      var dth = (w - ha) * BEAT; hw.rot = wob(dth, -1.6, 2.6, 5); hw.plaqueRot = wob(dth, -9, 1.3, 2.4);
      hw.writeK = seg(w, ha + 0.2, ha + 0.9);
      if (w >= Bt.help_capture - 0.5) { hw.x = lerp(HELP.bx, HELP.x, OVER(seg(w, Bt.help_capture - 0.5, Bt.help_capture))); }
      if (w >= Bt.help_fall - 0.45) { hw.fall = ein(seg(w, Bt.help_fall - 0.45, Bt.help_fall)) - (w > Bt.help_fall ? Math.abs(wob((w - Bt.help_fall) * BEAT, 0.12, 3, 7)) : 0); hw.dustK = seg(w, Bt.help_fall, Bt.help_fall + 1); hw.plaqueRot = 0; }
    }
    drawDoor(HELP.D, hw);
    var hop = w >= Bt.help_arrive + 0.15;
    HELP.op.g.style.opacity = hop ? 1 : 0;
    if (hop) drawPuppet(HELP.op, STAND, { x: HELP.bx - doorW(1) * 0.5 - 90, ground: GROUND - 22, s: 0.9, hk: 1, sw: 5.6, z: z, face: { smile: 0.9, look: 0.8 }, reveal: seg(w, Bt.help_arrive + 0.15, Bt.help_arrive + 1.1) });

    // ---------------- HUD
    CAPS.forEach(function (c) {
      var a = c.c.from, e = c.c.to, on = b >= a - 0.01 && b < e + 0.6;
      c.g.style.opacity = on ? 1 - seg(b, e, e + 0.45) : 0;
      if (on) c.glyphs.forEach(function (gl, j) {
        var k = eout(seg((b - a) * BEAT, j * 0.035, j * 0.035 + 0.28));
        gl.el.style.opacity = k;
        gl.el.setAttribute("transform", gl.el.getAttribute("transform").replace(/translate\(([-\d.]+),[-\d.]+\)/, "translate($1," + r1((1 - k) * 10) + ")"));
      });
    });
    // age tag
    var curAge = w < DOORS[0].walk[0] + 2.5 ? "6岁" : null;
    DOORS.forEach(function (d) { if (d.walk && w >= d.walk[0] + 2.5) curAge = d.grow_to; });
    var ageOn = (w >= Bt.child_age_tag && w < 79.6) ? 1 : 0;
    if (inRewind) ageOn = w < 79.6 && w > 12.5 ? 1 : 0;
    ageG.style.opacity = ageOn;
    for (var a in AGE_T) {
      var flip = 1;
      DOORS.forEach(function (d) { if (d.walk && d.grow_to === a) { var k = seg(w, d.walk[0] + 2.5, d.walk[0] + 2.9); flip = OVER(k); } });
      AGE_T[a].style.opacity = a === curAge ? 1 : 0;
      AGE_T[a].setAttribute("transform", "scale(1," + r1(clamp(flip, 0.05, 1.3) * 100) / 100 + ")");
    }
    // rewind mark
    rwG.style.opacity = inRewind ? (Math.floor(t * 6) % 2 ? 1 : 0.35) : 0;
    // title (start) and end card
    var tOn = 0, tk = 0;
    if (b >= Bt.title_hit && b < 12) { tOn = 1; tk = seg(b, Bt.title_hit, Bt.title_hit + 0.6); }
    if (b >= Bt.end_title) { tOn = 1 - seg(b, Bt.fade_out[0], Bt.fade_out[1]); tk = seg(b, Bt.end_title + 0.2, Bt.end_title + 1.0); }
    titleG.style.opacity = tOn;
    if (tOn) {
      var sc = 1 + 0.08 * (1 - OVER(tk));
      titleG.setAttribute("transform", "translate(960," + (b >= Bt.end_title ? 440 : 470) + ") scale(" + r1(sc * 1000) / 1000 + ")");
      bleed.setAttribute("scale", r1(2 + 70 * (1 - eout(tk))));
      bleedBlur.setAttribute("stdDeviation", r1(0.4 + 9 * (1 - eout(tk))));
      seal.style.opacity = b >= Bt.end_title ? 0 : OVER(seg(b, 9.4, 9.8));
      seal.setAttribute("transform", "translate(318,-118) rotate(4) scale(" + r1(clamp(OVER(seg(b, 9.4, 9.8)) * 100, 0, 200) / 100) + ")");
      // scribble-wipe away (start title only)
      var wk = b < 12 ? seg(b, Bt.title_wipe, 12) : 0;
      wipeMask.style.strokeDashoffset = r1(5200 * (1 - eout(wk)));
    }
    subG.style.opacity = b >= 9 && b < 12 ? seg(b, 9, 9.6) * (1 - seg(b, Bt.title_wipe, Bt.title_wipe + 0.3)) : 0;
    qG.style.opacity = b >= Bt.end_question ? seg(b, Bt.end_question, Bt.end_question + 0.8) * (1 - seg(b, Bt.fade_out[0], Bt.fade_out[1])) : 0;
  }
  var bleed = document.getElementById("bleedDisp"), bleedBlur = document.getElementById("bleedBlur");

  // ------------------------------------------------------------------ the clock
  window.__timelines = window.__timelines || {};
  var tl = window.gsap.timeline({ paused: true });
  var clock = { t: 0 };
  tl.to(clock, { t: DUR, duration: DUR, ease: "none", onUpdate: function () { render(clock.t); } }, 0);
  window.__timelines["main"] = tl;
  window.__dxRender = render;   // for local frame checks
  render(0);
})();
