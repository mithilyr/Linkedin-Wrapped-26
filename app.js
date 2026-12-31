/* The page: copy the prompt, read the answer, add photos, make the PDF. Nothing is sent anywhere. */
(function () {
  const $ = (id) => document.getElementById(id), { W, H, LOOKS, TYPES, drawSlide } = window.Wrapped;
  const FIX = 'Give me the whole answer again as ONE code block with only valid JSON in it: straight quotes, no comments, no trailing commas, nothing cut off.';
  let data = null, photos = {}, busy = false;

  const EXAMPLE = {
    name: 'Amaya', year: 2026, look: 'candy',
    slides: [
      { type: 'cover', title: "Amaya's 2026, wrapped", line: 'Spreadsheets in January. Robots in December.', photos: [{ idea: 'a clear photo of you', note: 'hello, that’s me' }, { idea: 'your first office', note: '' }, { idea: 'the robot on the table', note: '' }] },
      { type: 'story', title: 'The year started in a spreadsheet', text: 'I was a data intern at a tea company. One very large file, one great team, and more tea than I can count.', photos: [{ idea: 'the view from your desk', note: 'my office window' }, { idea: 'the team at the office', note: 'they knew every shortcut' }] },
      { type: 'steps', title: 'How a spreadsheet became a robot', steps: ['The file took two hours to update, every single week.', 'So I wrote a script that does it in a minute.', 'Someone asked: can it move real boxes too?', 'Great question. I joined the robotics club.'], photos: [] },
      { type: 'win', title: 'First contest. Third place.', text: 'Four of us, one robot, and the loudest cheer in the hall.', photos: [{ idea: 'you on stage with the prize', note: '' }, { idea: 'the robot before the race', note: 'before' }, { idea: 'the team with the medal', note: 'after' }] },
      { type: 'projects', title: 'Things I built', items: [{ name: 'Tea Tracker', about: 'two hours of work in a minute', team: false, idea: 'a screenshot of the app' }, { name: 'Boxy', about: 'a robot that follows a line', team: true, idea: 'the robot' }, { name: 'Bus Buddy', about: 'tells me when to run', team: false, idea: 'a screenshot of it' }] },
      { type: 'numbers', title: 'The year in numbers', items: [{ value: '3', label: 'projects built and finished' }, { value: '12', label: 'Saturdays at the robotics club' }, { value: '1', label: 'medal on my wall' }], text: 'And a lot of new friends along the way.' },
      { type: 'thanks', title: 'I did not do this alone', text: 'Thank you for the lifts, the lunches and the late calls.', names: ['Ruwan', 'Dilini', 'Mr. Perera', 'the robotics club'], photos: [{ idea: 'a group photo with friends', note: 'same table, every Friday' }] },
      { type: 'outro', title: '2027 is going to be fun', plans: [{ when: 'Feb', what: 'Final year begins' }, { when: 'June', what: 'Boxy gets an upgrade' }], question: 'What was your best day this year?', link: 'amaya.example', photos: [{ idea: 'you and the team', note: 'thanks for reading' }] }
    ],
    caption: 'I started 2026 with a spreadsheet. I am ending it with a robot.\n\nWhat a year.\n\nThank you Ruwan, Dilini and Mr. Perera, for building it with me.\n\n2027 is going to be fun.\n\nWhat was your best day this year?\n\n#2026Wrapped',
    tag: ['Ruwan', 'Dilini', 'Mr. Perera']
  };

  /* ---------- reading the chatbot's answer ---------- */
  const str = (v, n) => (v == null || typeof v === 'object' ? '' : String(v)).replace(/[ \t]+/g, ' ').trim().slice(0, n || 400);
  const list = (v) => Array.isArray(v) ? v : v ? [v] : [];
  const MAX = { cover: 3, story: 3, win: 3, moments: 4 };

  function clean(raw) {
    if (Array.isArray(raw)) raw = { slides: raw };
    const src = list(raw && raw.slides).filter((s) => s && typeof s === 'object');
    if (!src.length) throw new Error('no slides');
    const out = { name: str(raw.name, 60) || 'My', year: str(raw.year, 4) || '2026', look: LOOKS[str(raw.look).toLowerCase()] ? str(raw.look).toLowerCase() : 'candy', caption: str2(raw.caption), tag: list(raw.tag || raw.tags).map((t) => str(t, 80)).filter(Boolean) };
    out.slides = src.slice(0, 20).map((s, i) => {
      const type = Object.prototype.hasOwnProperty.call(TYPES, str(s.type).toLowerCase()) ? str(s.type).toLowerCase() : 'story', o = { id: 's' + i, type, title: str(s.title, 120) };
      const pics = list(s.photos).map((p) => typeof p === 'string' ? { idea: str(p, 90), note: '' } : { idea: str(p && p.idea, 90), note: str(p && p.note, 50) }).slice(0, MAX[type] || 2);
            if (type === 'cover') o.line = str(s.line || s.text, 160);
      if (['story', 'win', 'moments', 'numbers', 'thanks'].includes(type)) o.text = str(s.text, 360);
      if (type === 'steps') o.steps = list(s.steps).map((t) => str(t && t.text || t, 180)).filter(Boolean).slice(0, 4);
      if (type === 'projects') o.items = list(s.items).slice(0, 5).map((p) => ({ name: str(p && p.name || p, 60), about: str(p && p.about, 90), team: !!(p && p.team === true || str(p && p.team) === 'true'), idea: str(p && p.idea, 90) || 'a screenshot of it', note: '' }));
      if (type === 'numbers') o.items = list(s.items).slice(0, 4).map((p) => ({ value: str(p && p.value, 14), label: str(p && p.label, 90) })).filter((p) => p.value);
      if (type === 'thanks') o.names = list(s.names).map((t) => str(t, 50)).filter(Boolean).slice(0, 8);
      if (type === 'outro') { o.plans = list(s.plans).slice(0, 3).map((p) => ({ when: str(p && p.when, 16), what: str(p && p.what || (typeof p === 'string' ? p : ''), 90) })); o.question = str(s.question, 120); o.link = str(s.link, 80); }
      if (type !== 'projects' && type !== 'numbers') o.photos = type === 'win' && !pics.length ? [{ idea: 'one big photo', note: '' }] : pics;
      return o;
    });
    return out;
  }
  function str2(v) { return (typeof v === 'string' ? v : '').replace(/\\n/g, '\n').trim().slice(0, 3000); }

  /* Chatbots add words around the JSON, curly quotes and extra commas. Try the plain text first, then repairs. */
  function read(textIn) {
    const all = String(textIn).replace(/[\uFEFF\u200B]/g, '').replace(/\u00A0/g, ' ');
    const a = all.indexOf('{'), b = all.lastIndexOf('}');
    if (a < 0 || b < a) throw new Error('no json');
    const body = all.slice(a, b + 1), commas = (t) => t.replace(/,(\s*[}\]])/g, '$1');
    const lines = (t) => t.replace(/"(?:[^"\\]|\\.)*"/gs, (m) => m.replace(/\r?\n/g, '\\n'));
    /* Curly quotes only become straight ones where JSON expects a quote, so “quoted words” inside a sentence stay. */
    const quotes = (t) => t.replace(/([{\[,:]\s*)[“”„]/g, '$1"').replace(/[“”](\s*[:,}\]])/g, '"$1');
    for (const fix of [(t) => t, commas, (t) => commas(lines(t)), (t) => commas(lines(quotes(t))), (t) => commas(lines(t.replace(/[“”„]/g, '"')))]) {
      try { return clean(JSON.parse(fix(body))); } catch (e) { if (e.message === 'no slides') throw e; }
    }
    throw new Error('bad json');
  }

  /* ---------- the slides on the page ---------- */
  const el = (tag, props, ...kids) => { const e = Object.assign(document.createElement(tag), props || {}); e.append(...kids); return e; };
  const NAMES = { title: 'Title', text: 'Text', line: 'Line at the bottom', steps: 'Step', name: 'Name', about: 'About', value: 'Number', label: 'What it counts', names: 'Name', when: 'When', what: 'What', question: 'Question', link: 'Link', note: 'Photo note' };

  function fields(obj, redraw, into, n) {
    for (const k of Object.keys(obj)) {
      const v = obj[k];
      if (['id', 'type', 'idea'].includes(k)) continue;
      if (typeof v === 'boolean') { const c = el('input', { type: 'checkbox', checked: v }); c.onchange = () => { obj[k] = c.checked; redraw(); }; into.append(el('label', { className: 'tick' }, c, 'Built with a team')); }
      else if (Array.isArray(v)) v.forEach((x, i) => typeof x === 'string' ? one(v, i, `${NAMES[k] || k} ${i + 1}`) : fields(x, redraw, into, i + 1));
      else one(obj, k, (NAMES[k] || k) + (n ? ' ' + n : ''));
    }
    function one(o, k, label) {
      const t = el('textarea', { value: o[k], rows: String(o[k]).length > 50 ? 3 : 1 });
      t.oninput = () => { o[k] = t.value; redraw(); };
      into.append(el('label', {}, label, t));
    }
  }

  function render() {
    const box = $('slides'); box.replaceChildren();
    data.slides.forEach((s, i) => {
      const canvas = el('canvas', { width: W, height: H }), pics = el('div', { className: 'pics' }), adjust = el('div', { className: 'adjust', hidden: true }), words = el('div', { className: 'words', hidden: true });
      canvas.setAttribute('role', 'img');
      let slots = [];
      const redraw = () => { slots = drawSlide(canvas, data, i, photos, { hints: true }); canvas.setAttribute('aria-label', `Slide ${i + 1}: ${s.title}`); save(); };
      const showPics = () => {
        pics.replaceChildren(...slots.map((p) => {
          const b = el('button', { type: 'button', className: photos[p.key] ? 'done' : '', textContent: (photos[p.key] ? '✓ ' : '+ ') + p.idea });
          b.onclick = () => photos[p.key] ? tune(p) : pick(p); return b;
        }));
      };
      const pick = (p) => {
        const f = el('input', { type: 'file', accept: 'image/*' });
        f.onchange = async () => { if (!f.files[0]) return; try { photos[p.key] = await load(f.files[0]); say(''); } catch (e) { return say('That picture could not be opened. Please use a JPG or PNG. On an iPhone, a screenshot of the photo works.'); } redraw(); showPics(); tune(p); };
        f.click();
      };
      const tune = (p) => {
        const g = photos[p.key];
        const slide = (label, key, min, max) => { const r = el('input', { type: 'range', min, max, step: 0.01, value: g[key] }); r.oninput = () => { g[key] = +r.value; redraw(); }; return el('label', {}, label, r); };
        const btn = (t, f) => { const b = el('button', { type: 'button', textContent: t }); b.onclick = f; return b; };
        adjust.hidden = false;
        adjust.replaceChildren(el('b', {}, p.idea), slide('Left and right', 'x', 0, 1), slide('Up and down', 'y', 0, 1), slide('Zoom', 'zoom', 1, 3),
          el('div', { className: 'row' }, btn('Change photo', () => pick(p)), btn('Remove photo', () => { delete photos[p.key]; adjust.hidden = true; redraw(); showPics(); }), btn('Done', () => { adjust.hidden = true; })));
      };
      canvas.onclick = (e) => {
        const r = canvas.getBoundingClientRect(), x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * H / r.height;
        const hit = slots.slice().reverse().find((p) => { const a = -p.deg * Math.PI / 180, dx = x - p.cx, dy = y - p.cy; return Math.abs(dx * Math.cos(a) - dy * Math.sin(a)) < p.w / 2 && Math.abs(dx * Math.sin(a) + dy * Math.cos(a)) < p.h / 2; });
        if (hit) photos[hit.key] ? tune(hit) : pick(hit);
      };
      const tool = (t, label, f, off) => { const b = el('button', { type: 'button', textContent: t, disabled: !!off }); b.setAttribute('aria-label', label); b.onclick = f; return b; };
      const move = (d) => { data.slides.splice(i + d, 0, data.slides.splice(i, 1)[0]); render(); };
      const edit = tool('Edit words', `Edit the words on slide ${i + 1}`, () => { if (!words.children.length) fields(s, () => { redraw(); showPics(); }, words); words.hidden = !words.hidden; edit.setAttribute('aria-expanded', !words.hidden); });
      box.append(el('article', {}, canvas, pics, adjust, el('div', { className: 'row' }, edit, tool('↑', `Move slide ${i + 1} earlier`, () => move(-1), i === 0), tool('↓', `Move slide ${i + 1} later`, () => move(1), i === data.slides.length - 1), tool('Remove slide', `Remove slide ${i + 1}`, () => { if (data.slides.length > 1) { data.slides.splice(i, 1); render(); } }, data.slides.length < 2)), words));
      redraw(); showPics();
    });
    $('looks').replaceChildren(...Object.keys(LOOKS).map((k) => { const b = el('button', { type: 'button', textContent: k[0].toUpperCase() + k.slice(1) }); b.setAttribute('aria-pressed', data.look === k); b.style.setProperty('--a', LOOKS[k].bg[0]); b.style.setProperty('--b', LOOKS[k].main); b.onclick = () => { data.look = k; render(); }; return b; }));
    $('caption').value = data.caption; $('tags').textContent = data.tag.length ? 'People and pages to tag: ' + data.tag.join(', ') : '';
  }

  /* Large phone photos are made smaller first, so the page stays quick. */
  async function load(file) {
    const url = URL.createObjectURL(file);
    try {
      const img = new Image(); img.src = url; await img.decode();
      const z = Math.min(1, 2200 / Math.max(img.naturalWidth, img.naturalHeight)), c = el('canvas', { width: Math.round(img.naturalWidth * z), height: Math.round(img.naturalHeight * z) });
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      return { img: c, x: 0.5, y: 0.5, zoom: 1 };
    } finally { URL.revokeObjectURL(url); }
  }

  /* ---------- the PDF: one JPEG per page ---------- */
  async function pdf() {
    const enc = new TextEncoder(), parts = [], at = []; let size = 0;
    const add = (d) => { const b = typeof d === 'string' ? enc.encode(d) : d; parts.push(b); size += b.length; };
    const obj = (n, d) => { at[n] = size; add(`${n} 0 obj\n`); (Array.isArray(d) ? d : [d]).forEach(add); add('\nendobj\n'); };
    const n = data.slides.length, c = el('canvas', { width: W * 2, height: H * 2 });
    add('%PDF-1.4\n');
    obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
    obj(2, `<< /Type /Pages /Count ${n} /Kids [${data.slides.map((_, i) => `${3 + i * 3} 0 R`).join(' ')}] >>`);
    for (let i = 0; i < n; i++) {
      say(`Making slide ${i + 1} of ${n}…`);
      drawSlide(c, data, i, photos, {});
      const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.92)), jpg = new Uint8Array(await blob.arrayBuffer()), k = 3 + i * 3, draw = 'q 810 0 0 1012.5 0 0 cm /I Do Q';
      obj(k, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 810 1012.5] /Resources << /XObject << /I ${k + 1} 0 R >> >> /Contents ${k + 2} 0 R >>`);
      obj(k + 1, [`<< /Type /XObject /Subtype /Image /Width ${W * 2} /Height ${H * 2} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`, jpg, '\nendstream']);
      obj(k + 2, `<< /Length ${draw.length} >>\nstream\n${draw}\nendstream`);
    }
    const start = size, count = 3 + n * 3;
    add(`xref\n0 ${count}\n0000000000 65535 f \n` + at.slice(1).map((o) => String(o).padStart(10, '0') + ' 00000 n \n').join('') + `trailer\n<< /Size ${count} /Root 1 0 R >>\nstartxref\n${start}\n%%EOF`);
    c.width = 0;
    return new Blob(parts, { type: 'application/pdf' });
  }

  /* ---------- small things ---------- */
  const say = (t) => { $('status').textContent = t; };
  function save() { try { localStorage.setItem('wrapped26', JSON.stringify(data)); } catch (e) { /* private window: carry on without a saved draft */ } }
  function open(d) { data = d; photos = {}; $('make').hidden = $('post').hidden = false; $('problem').hidden = true; render(); $('make').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
  async function copy(t, b) {
    const was = b.dataset.was || (b.dataset.was = b.textContent);
    try { await navigator.clipboard.writeText(t); } catch (e) { const x = el('textarea', { value: t }); document.body.append(x); x.select(); document.execCommand('copy'); x.remove(); }
    b.textContent = 'Copied'; clearTimeout(b.t); b.t = setTimeout(() => { b.textContent = was; }, 2500);
  }

  $('prompt').textContent = window.PROMPT;
  document.querySelectorAll('.copy-prompt').forEach((b) => { b.onclick = () => copy(window.PROMPT, b); });
  $('copy-fix').onclick = (e) => copy(FIX, e.currentTarget);
  $('copy-caption').onclick = (e) => copy($('caption').value, e.currentTarget);
  $('caption').oninput = () => { data.caption = $('caption').value; save(); };
  $('go').onclick = () => {
    if (!$('answer').value.trim()) { $('answer').focus(); return; }
    try { open(read($('answer').value)); } catch (e) { $('problem').hidden = false; }
  };
  $('example').onclick = () => open(clean(EXAMPLE));
  $('download').onclick = async () => {
    if (busy) return; busy = true; $('download').disabled = true;
    try {
      const a = el('a', { href: URL.createObjectURL(await pdf()), download: `${data.name.replace(/[^\p{L}\p{N} _-]/gu, '') || 'My'} ${data.year} Wrapped.pdf` });
      document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
      say('Your PDF is ready. If nothing downloaded, open this page in Chrome or Safari and try again.');
    } catch (e) { say('The PDF could not be made on this device. Please try again on a computer.'); }
    busy = false; $('download').disabled = false;
  };
  addEventListener('beforeunload', (e) => { if (Object.keys(photos).length) e.preventDefault(); });

  (async () => {
    await Promise.all(['800 40px "Bricolage Grotesque"', '500 40px "Bricolage Grotesque"', '40px "Gochi Hand"'].map((f) => document.fonts.load(f))).catch(() => {});
    const ex = clean(EXAMPLE); [0, 3, 5].forEach((n, i) => drawSlide($('ex' + i), ex, n, {}, {}));
    let old = null; try { old = JSON.parse(localStorage.getItem('wrapped26')); } catch (e) { /* no saved draft */ }
    if (old && old.slides) { $('resume').hidden = false; $('resume').onclick = () => open(clean(old)); }
  })();
  window.WrappedApp = { read, clean };
})();
