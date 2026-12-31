/* Draws one slide on a canvas, 1080 x 1350. The preview and the PDF use the same code. */
(function () {
  const W = 1080, H = 1350, M = 72;
  const SANS = '"Bricolage Grotesque", "Noto Sans Sinhala", "Noto Sans Tamil", "Segoe UI", system-ui, sans-serif';
  const HAND = '"Gochi Hand", "Noto Sans Sinhala", "Noto Sans Tamil", "Segoe Print", cursive';
  const INK = '#1A2040';

  const LOOKS = {
    candy: { ink: INK, bg: ['#DCE8FF', '#FFF0B3', '#FFDDE3', '#DDF5E3', '#E6DFFF', '#FFE3D3'], blob: ['#FFE583', '#FFD8C2', '#FFF0B3', '#BFE9CC', '#FFD3DC', '#CFE0FF'], main: '#3B5BFF', pop: '#FF6B57', tape: '#FF9DB5' },
    night: { ink: '#F6F4FF', bg: ['#15172E', '#231539', '#0F2633', '#2C1527', '#112B25', '#2A1D12'], blob: ['#2B2F63', '#46266F', '#17475C', '#5A2349', '#1B5142', '#573815'], main: '#8FA2FF', pop: '#FFC857', tape: '#FFC857' },
    forest: { ink: '#1D3329', bg: ['#E4EEDF', '#F5EFDC', '#D8E8E3', '#EDE6D6', '#E1EBCF', '#DDE7EA'], blob: ['#C5DDBB', '#E9DBAF', '#B5D5CC', '#D9CBAA', '#C9DBA3', '#BDD2D8'], main: '#2F7D5B', pop: '#D9713C', tape: '#E3B95B' },
    sunset: { ink: '#3A1733', bg: ['#FFE0CC', '#FFD3D6', '#FFECC2', '#F6D9EE', '#FFD9BF', '#FBE3E0'], blob: ['#FFC09A', '#FFABB4', '#FFD67E', '#E8B4DC', '#FFB88A', '#F5BFB9'], main: '#C73E6B', pop: '#F2762E', tape: '#F7A8C4' }
  };

  const font = (size, weight, hand) => hand ? `400 ${size}px ${HAND}` : `${weight || 700} ${size}px ${SANS}`;

  function wrap(c, text, max) {
    const out = [];
    for (const para of String(text).split(/\n+/)) {
      let line = '';
      for (let word of para.split(/\s+/).filter(Boolean)) {
        const next = line ? line + ' ' + word : word;
        if (c.measureText(next).width <= max) { line = next; continue; }
        if (line) out.push(line);
        while (c.measureText(word).width > max && word.length > 1) {
          let n = word.length - 1;
          while (n > 1 && c.measureText(word.slice(0, n)).width > max) n--;
          const dash = word.lastIndexOf('-', n - 1); if (dash > 0) n = dash + 1;
          out.push(word.slice(0, n)); word = word.slice(n);
        }
        line = word;
      }
      if (line) out.push(line);
    }
    return out;
  }

  /* The largest size at which the text fits the box. At the smallest size, extra lines end in "…". */
  function fit(c, text, o) {
    const lh = o.lh || 1.15;
    let size = o.size, lines;
    for (;;) {
      c.font = font(size, o.weight, o.hand);
      lines = wrap(c, text, o.w);
      const tall = lines.length * size * lh > (o.h || 1e9) || lines.length > (o.lines || 99) || String(text).split(/[\s]+|-/).some((p) => c.measureText(p).width > o.w);
      if (!tall || size <= o.min) break;
      size = Math.max(o.min, size - 2);
    }
    const room = Math.max(1, Math.min(o.lines || 99, Math.floor((o.h || 1e9) / (size * lh))));
    if (lines.length > room) { lines = lines.slice(0, room); lines[room - 1] = lines[room - 1].replace(/[\s.,]*$/, '') + '…'; }
    return { lines, size, lh, h: lines.length * size * lh, weight: o.weight, hand: o.hand };
  }
  function put(c, t, x, y, color, align) {
    c.font = font(t.size, t.weight, t.hand);
    c.fillStyle = color; c.textAlign = align || 'left'; c.textBaseline = 'alphabetic';
    t.lines.forEach((l, i) => c.fillText(l, x, y + t.size * 0.86 + i * t.size * t.lh));
    c.textAlign = 'left';
    return y + t.h;
  }
  const text = (c, s, x, y, o, color, align) => s ? put(c, fit(c, s, o), x, y, color, align) : y;

  function box(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r || 0); }
  function turned(c, x, y, deg, f) { c.save(); c.translate(x, y); c.rotate(deg * Math.PI / 180); f(); c.restore(); }

  /* Small line drawings, shown where there is no photo yet. Drawn around 0,0 in a 200 x 200 box. */
  const DOODLES = {
    star(c) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 38 : 84; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); },
    heart(c) { c.beginPath(); c.moveTo(0, 72); c.bezierCurveTo(-120, -10, -70, -90, 0, -34); c.bezierCurveTo(70, -90, 120, -10, 0, 72); c.fill(); c.stroke(); },
    trophy(c) { c.beginPath(); c.moveTo(-46, -72); c.lineTo(46, -72); c.bezierCurveTo(46, 10, 24, 26, 0, 30); c.bezierCurveTo(-24, 26, -46, 10, -46, -72); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-46, -54); c.bezierCurveTo(-90, -54, -80, 0, -38, -8); c.moveTo(46, -54); c.bezierCurveTo(90, -54, 80, 0, 38, -8); c.moveTo(0, 30); c.lineTo(0, 62); c.moveTo(-36, 70); c.lineTo(36, 70); c.stroke(); },
    laptop(c) { box(c, -72, -62, 144, 96, 10); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-96, 56); c.lineTo(96, 56); c.moveTo(-30, -26); c.lineTo(-48, -12); c.lineTo(-30, 2); c.moveTo(30, -26); c.lineTo(48, -12); c.lineTo(30, 2); c.moveTo(8, -34); c.lineTo(-8, 10); c.stroke(); },
    bulb(c) { c.beginPath(); c.arc(0, -20, 52, Math.PI * 0.8, Math.PI * 2.2); c.lineTo(22, 44); c.lineTo(-22, 44); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-18, 62); c.lineTo(18, 62); c.moveTo(-8, 78); c.lineTo(8, 78); c.moveTo(-16, -16); c.lineTo(0, 0); c.lineTo(16, -16); c.moveTo(0, 0); c.lineTo(0, 40); c.stroke(); },
    camera(c) { box(c, -84, -44, 168, 108, 18); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-34, -44); c.lineTo(-20, -68); c.lineTo(20, -68); c.lineTo(34, -44); c.stroke(); c.beginPath(); c.arc(0, 10, 30, 0, 7); c.stroke(); },
    hill(c) { c.beginPath(); c.arc(44, -44, 24, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-92, 62); c.lineTo(-34, -34); c.lineTo(6, 28); c.lineTo(30, -2); c.lineTo(92, 62); c.closePath(); c.fill(); c.stroke(); },
    cap(c) { c.beginPath(); c.moveTo(0, -56); c.lineTo(94, -16); c.lineTo(0, 24); c.lineTo(-94, -16); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-50, 6); c.lineTo(-50, 44); c.quadraticCurveTo(0, 74, 50, 44); c.lineTo(50, 6); c.moveTo(94, -16); c.lineTo(94, 40); c.stroke(); },
    chat(c) { box(c, -84, -64, 168, 104, 26); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-40, 40); c.lineTo(-48, 76); c.lineTo(-6, 40); c.fill(); c.stroke(); for (const x of [-36, 0, 36]) { c.beginPath(); c.arc(x, -12, 4, 0, 7); c.stroke(); } },
    rocket(c) { c.beginPath(); c.moveTo(0, -88); c.bezierCurveTo(50, -40, 40, 20, 28, 44); c.lineTo(-28, 44); c.bezierCurveTo(-40, 20, -50, -40, 0, -88); c.fill(); c.stroke(); c.beginPath(); c.arc(0, -22, 14, 0, 7); c.moveTo(-34, 8); c.lineTo(-62, 48); c.lineTo(-28, 44); c.moveTo(34, 8); c.lineTo(62, 48); c.lineTo(28, 44); c.moveTo(-12, 60); c.lineTo(-12, 80); c.moveTo(12, 60); c.lineTo(12, 80); c.stroke(); }
  };
  const HINTS = [[/hackathon|prize|award|trophy|medal|win|won/i, 'trophy'], [/screen|code|app|website|laptop|dashboard|github/i, 'laptop'], [/graduat|degree|universit|campus|certificate|class|school/i, 'cap'], [/idea|workshop|learn|book/i, 'bulb'], [/team|friend|group|people|colleague|family/i, 'heart'], [/talk|stage|speak|meeting|event|office/i, 'chat'], [/trip|travel|beach|view|hike|sunset/i, 'hill'], [/launch|start|release/i, 'rocket'], [/you\b|selfie|portrait|face/i, 'camera']];
  const NAMES = Object.keys(DOODLES);
  function doodleFor(idea, n) { for (const [re, d] of HINTS) if (re.test(idea || '')) return d; return NAMES[n % NAMES.length]; }

  function mascot(R, x, y, s, mood) {
    const { c, look } = R;
    turned(c, x, y, mood === 'party' ? 5 : -5, () => {
      c.scale(s / 200, s / 200); c.lineCap = c.lineJoin = 'round'; c.strokeStyle = look.ink; c.lineWidth = 8;
      c.beginPath(); c.moveTo(-32, 72); c.lineTo(-36, 118); c.lineTo(-50, 118); c.moveTo(32, 72); c.lineTo(36, 118); c.lineTo(50, 118);
      if (mood === 'party') { c.moveTo(-76, 10); c.lineTo(-108, -26); c.moveTo(76, 10); c.lineTo(108, -26); } else { c.moveTo(-76, 10); c.lineTo(-104, 34); c.moveTo(76, 10); c.lineTo(106, -18); }
      c.stroke(); c.strokeStyle = INK;
      c.fillStyle = look.main; box(c, -78, -78, 156, 152, 40); c.fill(); c.stroke();
      c.fillStyle = '#fff'; for (const e of [-28, 28]) { c.beginPath(); c.arc(e, -14, 19, 0, 7); c.fill(); }
      c.fillStyle = INK; for (const e of [-24, 32]) { c.beginPath(); c.arc(e, -12, 9, 0, 7); c.fill(); }
      c.strokeStyle = INK; c.lineWidth = 7; c.beginPath(); c.arc(0, 18, 20, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
      if (mood === 'party') { c.fillStyle = look.pop; c.lineWidth = 8; c.beginPath(); c.moveTo(-32, -80); c.lineTo(4, -148); c.lineTo(36, -80); c.closePath(); c.fill(); c.stroke(); }
    });
  }

  /* One photo place: a white frame, a photo or a drawing, and a handwritten note. */
  function photo(R, key, p, x, y, w, h, o) {
    const { c, look } = R; o = o || {}; p = p || {};
    const pad = o.bare ? 0 : Math.max(10, Math.min(18, w * 0.035));
    const note = !o.bare && p.note ? Math.max(48, Math.min(66, h * 0.16)) : 0;
    const iw = w - pad * 2, ih = h - pad * 2 - note;
    const cx = x + w / 2, cy = y + h / 2, deg = o.turn || 0;
    turned(c, cx, cy, deg, () => {
      c.translate(-w / 2, -h / 2);
      if (!o.bare) {
        c.save(); c.shadowColor = 'rgba(20,24,60,.24)'; c.shadowBlur = 26 * R.k; c.shadowOffsetY = 9 * R.k; c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.restore();
      }
      c.save(); box(c, pad, pad, iw, ih, o.round || 0); c.clip();
      const got = R.photos[key];
      if (got) {
        const z = Math.max(iw / got.img.width, ih / got.img.height) * got.zoom, dw = got.img.width * z, dh = got.img.height * z;
        c.fillStyle = '#fff'; c.fillRect(pad, pad, iw, ih);
        c.drawImage(got.img, pad + (iw - dw) * got.x, pad + (ih - dh) * got.y, dw, dh);
      } else {
        const tint = ['#C9D8FF', '#FFD9A8', '#FFC4D0', '#BFE9CC', '#D9CCFF', '#FFE27A'][(R.n + R.slots.length * 2) % 6];
        c.fillStyle = tint; c.fillRect(pad, pad, iw, ih);
        c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.arc(pad + iw * 0.5, pad + ih * 0.46, Math.min(iw, ih) * 0.36, 0, 7); c.fill();
        c.save(); c.translate(pad + iw / 2, pad + ih * 0.46); const z = Math.min(iw, ih) / 360; c.scale(z, z);
        c.strokeStyle = INK; c.lineWidth = 9; c.lineCap = c.lineJoin = 'round'; c.fillStyle = '#fff';
        DOODLES[doodleFor(p.idea, R.n + R.slots.length)](c); c.restore();
        if (R.hints) {
          const t = fit(c, '+ ' + (p.idea || 'add a photo'), { size: 28, min: 20, w: iw - 44, lines: 2, weight: 700 });
          c.fillStyle = 'rgba(26,32,64,.9)'; box(c, pad + 10, pad + ih - t.h - 26, iw - 20, t.h + 16, 12); c.fill();
          put(c, t, pad + 22, pad + ih - t.h - 18, '#fff');
        }
      }
      c.restore();
      if (note) {
        const t = fit(c, p.note, { size: Math.min(42, note * 0.7), min: 22, w: iw - 12, lines: 1, hand: true });
        put(c, t, w / 2, h - pad / 2 - note / 2 - t.h / 2 - 2, INK, 'center');
      }
      if (o.tape) { c.save(); c.globalAlpha = 0.9; c.fillStyle = look.tape; c.translate(w / 2, 0); c.rotate(-0.05); c.fillRect(-70, -20, 140, 38); c.restore(); }
    });
    R.slots.push({ key, idea: p.idea || 'a photo', cx, cy, w, h, deg });
  }

  /* Up to four photos in an area. */
  function spread(R, list, x, y, w, h) {
    const k = (i) => R.id + ':' + i, n = list.length;
    if (!n || h < 170) return;
    if (n === 1) { const pw = Math.min(w, h * 1.3), ph = Math.min(h, pw * 1.1); photo(R, k(0), list[0], x + (w - pw) / 2, y + (h - ph) / 2, pw, ph, { turn: -1.5, tape: 1 }); }
    else if (n === 2 && h > w * 0.72) { const pw = w * 0.66, ph = h * 0.5; photo(R, k(0), list[0], x, y, pw, ph, { turn: -2.5, tape: 1 }); photo(R, k(1), list[1], x + w - pw, y + h - ph, pw, ph, { turn: 2 }); }
    else if (n === 2) { const pw = w * 0.49, ph = Math.min(h, pw * 1.2), t = y + (h - ph) / 2; photo(R, k(0), list[0], x, t, pw, ph, { turn: -2, tape: 1 }); photo(R, k(1), list[1], x + w - pw, t, pw, ph, { turn: 2 }); }
    else if (n === 3) { const pw = w * 0.56, q = w * 0.46, qh = h * 0.5; photo(R, k(0), list[0], x, y + 10, pw, h - 20, { turn: -1 }); photo(R, k(1), list[1], x + w - q, y, q, qh, { turn: 2.5, tape: 1 }); photo(R, k(2), list[2], x + w - q, y + h - qh, q, qh, { turn: -2 }); }
    else { const pw = w * 0.49, ph = h * 0.49; for (let i = 0; i < 4; i++) photo(R, k(i), list[i], x + (i % 2) * (w - pw), y + (i > 1) * (h - ph), pw, ph, { turn: [-2, 1.6, 1.4, -1.8][i], tape: i === 0 }); }
  }

  const title = (R, s, y, o) => text(R.c, s, M, y, Object.assign({ size: 108, min: 62, w: W - M * 2, lines: 3, weight: 800, lh: 1.02 }, o), R.look.ink) + 26;
  const body = (R, s, y, o) => s ? text(R.c, s, M, y, Object.assign({ size: 44, min: 30, w: W - M * 2, h: 260, weight: 600, lh: 1.24 }, o), R.look.ink) + 26 : y;
  const END = H - 110;
  function blob(R, x, y, r) { R.c.fillStyle = R.blob; R.c.beginPath(); R.c.arc(x, y, r, 0, 7); R.c.fill(); }

  const TYPES = {
    cover(R, s) {
      blob(R, W - 130, 130, 330); blob(R, 120, H - 40, 300);
      mascot(R, W - 170, 140, 150);
      const y = text(R.c, s.title, M, 84, { size: 150, min: 66, w: W - M * 2 - 170, lines: 4, weight: 800, lh: 1 }, R.look.ink) + 40;
      const line = fit(R.c, s.line || '', { size: 46, min: 32, w: 640, h: 170, weight: 700, lh: 1.2 });
      const base = H - 84 - line.h, area = base - 46 - y, p = s.photos, k = (i) => R.id + ':' + i;
      put(R.c, line, M, base, R.look.ink);
      text(R.c, 'swipe →', W - M, H - 142, { size: 54, min: 54, w: 300, hand: true }, R.look.ink, 'right');
      if (p.length > 1) photo(R, k(1), p[1], 48, y + 10, 420, area * 0.7, { turn: -6 });
      if (p.length > 2) photo(R, k(2), p[2], W - 468, y + area * 0.3 - 10, 420, area * 0.7, { turn: 6 });
      if (p.length) { const w = p.length > 1 ? 480 : Math.min(720, area * 1.1), h = Math.min(area, w * 1.22); photo(R, k(0), p[0], (W - w) / 2, y + (area - h) / 2, w, h, { turn: -1, tape: 1 }); }
    },
    story(R, s) {
      const y = body(R, s.text, title(R, s.title, 76));
      if (s.photos.length) spread(R, s.photos, M - 12, y + 14, W - M * 2 + 24, END - y - 24); else mascot(R, W / 2, (y + END) / 2, 300);
    },
    steps(R, s) {
      let y = title(R, s.title, 76) + 8; const c = R.c, n = s.steps.length || 1, pics = s.photos.length;
      const each = Math.min(210, ((pics ? END - 380 : END) - y) / n);
      s.steps.forEach((t, i) => {
        const f = fit(c, t, { size: 46, min: 28, w: W - M * 2 - 116, h: each - 24, weight: 600, lh: 1.18 });
        const row = Math.max(84, f.h);
        c.fillStyle = R.look.main; c.beginPath(); c.arc(M + 40, y + 42, 40, 0, 7); c.fill();
        text(c, String(i + 1), M + 40, y + 19, { size: 44, min: 44, w: 80, weight: 800 }, R.name === 'night' ? INK : '#fff', 'center');
        put(c, f, M + 112, y + Math.max(0, (84 - f.h) / 2), R.look.ink); y += row + 28;
      });
      if (pics) spread(R, s.photos, M - 12, y + 8, W - M * 2 + 24, END - y - 18); else mascot(R, W - 210, Math.min(END - 130, y + 170), 220);
    },
    win(R, s) {
      photo(R, R.id + ':0', s.photos[0], 0, 0, W, 610, { bare: 1 });
      const y = body(R, s.text, title(R, s.title, 652, { size: 100 }), { h: 170 }), rest = s.photos.slice(1, 3);
      const h = Math.min(400, END - y - 10);
      if (h > 170) rest.forEach((p, i) => { const w = Math.min(430, h * 1.25); photo(R, R.id + ':' + (i + 1), p, M + i * (w + 36), y + 8, w, h, { turn: i ? 2 : -2 }); });
      if (rest.length < 2 && h > 230) mascot(R, W - 200, y + h / 2, 210);
    },
    projects(R, s) {
      const top = title(R, s.title, 76) + 4, c = R.c, list = s.items, n = list.length, wide = n % 2 === 1, rows = n === 2 ? 2 : Math.ceil(n / 2) || 1, gap = 34, half = (W - M * 2 - gap) / 2;
      const each = (END - 10 - top) / rows;
      list.forEach((it, i) => {
        const full = n === 2 || (wide && i === 0), slot = wide ? i + 1 : i, row = n === 2 ? i : full ? 0 : Math.floor(slot / 2), w = full ? W - M * 2 : half;
        const x = full ? M : M + (slot % 2) * (half + gap), y = top + row * each, cap = 104, h = Math.min(each - cap - 14, w * 0.8);
        photo(R, R.id + ':' + i, it, x, y, w, h, { turn: full ? 0 : (i % 2 ? 0.8 : -0.8) });
        const nm = fit(c, it.name + (it.team ? '*' : ''), { size: 38, min: 26, w, lines: 1, weight: 800 });
        put(c, nm, x, y + h + 14, R.look.ink);
        text(c, it.about, x, y + h + 18 + nm.h, { size: 31, min: 24, w, lines: 1, weight: 500 }, R.look.ink);
      });
      if (list.some((i) => i.team)) R.foot = '* Built with a team.';
    },
    numbers(R, s) {
      const c = R.c, y0 = title(R, s.title, 76) + 10, n = s.items.length || 1;
      const t = s.text ? fit(c, s.text, { size: 42, min: 30, w: W - M * 2 - 210, h: 180, weight: 600, lh: 1.24 }) : null;
      const each = Math.min(270, (END - y0 - (t ? Math.max(t.h, 200) + 30 : 0)) / n);
      const vals = s.items.map((it) => fit(c, it.value, { size: Math.min(170, each * 0.74), min: 60, w: 470, lines: 1, weight: 800, lh: 1 }));
      const vw = Math.max(200, ...vals.map((v) => { c.font = font(v.size, 800); return c.measureText(v.lines[0] || '').width; }));
      s.items.forEach((it, i) => {
        const y = y0 + i * each, v = vals[i];
        const b = put(c, v, M, y, i % 2 ? R.look.pop : R.look.main), l = fit(c, it.label, { size: 42, min: 28, w: W - M * 2 - vw - 40, h: each - 20, weight: 700, lh: 1.15 });
        put(c, l, M + vw + 40, y + (b - y - l.h) / 2, R.look.ink);
      });
      if (t) put(c, t, M, END - Math.max(t.h, 150) - 10, R.look.ink);
      mascot(R, W - 160, END - 110, 170);
    },
    thanks(R, s) {
      const c = R.c; let y = body(R, s.text, title(R, s.title, 76)), x = M; blob(R, W - 60, H - 120, 260);
      for (const name of s.names) {
        const f = fit(c, name, { size: 46, min: 30, w: W - M * 2 - 60, lines: 1, hand: true }); c.font = font(f.size, 400, true);
        const w = c.measureText(f.lines[0]).width + 52; if (x + w > W - M && x > M) { x = M; y += 88; }
        c.fillStyle = '#fff'; box(c, x, y, w, 72, 36); c.fill(); put(c, f, x + 26, y + 36 - f.h / 2, INK); x += w + 16;
      }
      if (s.names.length) y += 104;
      if (s.photos.length) spread(R, s.photos, M - 12, y + 10, W - M * 2 + 24, END - y - 20); else mascot(R, W / 2, (y + END) / 2, Math.min(300, (END - y) * 0.6));
    },
    outro(R, s) {
      const c = R.c, bits = [R.look.main, R.look.pop, R.look.tape, '#3FB777', '#FFC857'];
      for (let i = 1; i < 26; i++) { const x = (i * 397) % W, y = (i * 173) % 560; if (x > W - 330 || y < 60) turned(c, x, y, i * 47, () => { c.fillStyle = bits[i % 5]; c.fillRect(-8, -14, 16, 28); }); }
      let y = title(R, s.title, 90, { size: 124 }) + 8; const from = y;
      for (const p of s.plans) {
        const a = fit(c, p.when, { size: 42, min: 28, w: 160, lines: 1, weight: 800 }), b = fit(c, p.what, { size: 42, min: 28, w: 500, lines: 2, weight: 600, lh: 1.15 });
        put(c, a, M, y, R.look.ink); put(c, b, M + 180, y, R.look.ink); y += Math.max(a.h, b.h) + 18;
      }
      mascot(R, W - 180, from + 150, 210, 'party');
      y = Math.max(y, from + 280);
      const q = s.question ? fit(c, s.question, { size: 58, min: 38, w: W - M * 2, h: 190, hand: true, lh: 1.1 }) : null, qy = END - 14 - (q ? q.h : 0);
      if (s.photos.length) spread(R, s.photos, M - 12, y + 16, W - M * 2 + 24, qy - y - 50);
      if (q) put(c, q, M, qy, R.look.ink);
      R.foot = s.link;
    }
  };
  TYPES.moments = TYPES.story;

  function drawSlide(canvas, data, i, photos, opts) {
    const s = data.slides[i], k = canvas.width / W, c = canvas.getContext('2d'), name = LOOKS[data.look] ? data.look : 'candy', look = LOOKS[name];
    const R = { c, k, id: s.id, n: i, look, name, blob: look.blob[i % 6], photos, slots: [], hints: !!(opts && opts.hints) };
    c.setTransform(k, 0, 0, k, 0, 0);
    c.fillStyle = look.bg[i % 6]; c.fillRect(0, 0, W, H);
    (TYPES[s.type] || TYPES.story)(R, s);
    if (R.foot) text(c, R.foot, M, H - 70, { size: 27, min: 20, w: 700, lines: 1, weight: 500 }, look.ink);
    if (i) text(c, `${i + 1} / ${data.slides.length}`, W - M, H - 70, { size: 27, min: 27, w: 200, weight: 700 }, look.ink, 'right');
    return R.slots;
  }

  window.Wrapped = { W, H, LOOKS, TYPES, drawSlide };
})();
