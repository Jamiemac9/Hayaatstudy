/* HayaatStudy — app shell: learning path, lessons, rewards and the grown-up gate. */
(function () {
  'use strict';

  const SUBJECTS = window.HS_SUBJECTS;
  const KEY = 'hayaatstudy.v1';
  const $ = (sel, el = document) => el.querySelector(sel);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const todayStr = (d = new Date()) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  const dayDiff = (a, b) => Math.round((Date.parse(a) - Date.parse(b)) / 86400000);
  const fmtTime = (s) => (s == null ? '—' : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`);
  const level = (xp) => Math.floor(xp / 100) + 1;
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const rid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

  /* ---------- State (saved on this device) ---------- */
  const defaults = () => ({
    name: 'Hayaat', xp: 0, streak: 0, bestStreak: 0, lastDay: null, dailyGoal: 10, pin: null,
    lessons: {}, attempts: [], style: null, prizes: [], lock: false, leaves: 0,
    pomo: { on: false, workMin: 25, breakMin: 5, phase: 'work', endsAt: null },
  });
  /* XP prizes. Each one is won once, at the XP total shown. The grown-up hands over the real-world ones. */
  const PRIZES = [
    { xp: 100, emoji: '🦉', name: 'Hoot sticker', real: false },
    { xp: 250, emoji: '🍦', name: 'Ice-cream treat', real: true },
    { xp: 500, emoji: '🎬', name: 'Pick the family film', real: true },
    { xp: 1000, emoji: '🎁', name: 'A day out of your choice', real: true },
  ];
  const nextPrize = () => PRIZES.find((p) => S.xp < p.xp) || null;
  function awardPrizes() {
    if (!Array.isArray(S.prizes)) S.prizes = [];
    PRIZES.forEach((p) => {
      if (S.xp >= p.xp && !S.prizes.includes(p.xp)) {
        S.prizes.push(p.xp);
        toast(`🏆 Prize won: ${p.emoji} ${p.name}${p.real ? ' (ask a grown-up!)' : ''}`);
      }
    });
  }
  function load() {
    try { return Object.assign(defaults(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { return defaults(); }
  }
  let S = load();
  function save() {
    awardPrizes();
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('Could not save on this device'); }
  }

  let VIEW = 'home';
  let SUBJ = 'maths';
  let SESSION = null;
  let toastTimer = null;

  /* ---------- Lesson helpers ---------- */
  const lessonsOf = (unit) => Array.from({ length: unit.lessons }, (_, i) => ({ id: `${unit.id}-${i + 1}`, i, unit, label: `${unit.title} ${i + 1}` }));
  const flatLessons = (subj) => subj.units.flatMap(lessonsOf);
  const subjOf = (id) => SUBJECTS.find((s) => s.id === id);
  const isDone = (id) => (S.lessons[id]?.stars || 0) > 0;
  const isUnlocked = (subj, id) => {
    const flat = flatLessons(subj);
    const idx = flat.findIndex((l) => l.id === id);
    return idx <= 0 || (S.lessons[flat[idx - 1].id]?.stars || 0) >= 1;
  };
  const nextLesson = (subj) => flatLessons(subj).find((l) => isUnlocked(subj, l.id) && !isDone(l.id)) || null;
  const continueTarget = () => {
    const own = nextLesson(subjOf(SUBJ));
    if (own) return { subj: subjOf(SUBJ), lesson: own };
    for (const s of SUBJECTS) {
      const l = nextLesson(s);
      if (l) return { subj: s, lesson: l };
    }
    return null;
  };
  const todayCount = () => {
    const t = todayStr();
    return S.attempts.filter((a) => a.day === t).reduce((n, a) => n + a.items.length, 0);
  };
  const colours = (s) => `--c:${s.color};--cd:${s.dark}`;
  function touchStreak() {
    const t = todayStr();
    if (S.lastDay === t) return;
    S.streak = S.lastDay && dayDiff(t, S.lastDay) === 1 ? S.streak + 1 : 1;
    S.lastDay = t;
    S.bestStreak = Math.max(S.bestStreak, S.streak);
  }

  /* ---------- Mascot: Hoot the owl ---------- */
  function hoot(mood = 'happy', size = '') {
    const mouth = mood === 'sad' ? 'M50 96 Q60 90 70 96' : 'M50 92 Q60 101 70 92';
    return `<svg class="hoot ${size} ${mood}" viewBox="0 0 120 124" aria-hidden="true">
      <ellipse class="shadow" cx="60" cy="118" rx="34" ry="5"/>
      <path class="ear" d="M22 34 L30 8 L46 26 Z M98 34 L90 8 L74 26 Z"/>
      <path class="body" d="M60 16 C26 16 16 46 16 74 C16 102 34 110 60 110 C86 110 104 102 104 74 C104 46 94 16 60 16 Z"/>
      <ellipse class="wing l" cx="18" cy="78" rx="9" ry="18"/>
      <ellipse class="wing r" cx="102" cy="78" rx="9" ry="18"/>
      <circle class="eye" cx="44" cy="54" r="17"/>
      <circle class="eye" cx="76" cy="54" r="17"/>
      <circle class="pupil" cx="47" cy="56" r="8"/>
      <circle class="pupil" cx="79" cy="56" r="8"/>
      <circle class="shine" cx="50" cy="52" r="2.6"/>
      <circle class="shine" cx="82" cy="52" r="2.6"/>
      <path class="beak" d="M55 66 L60 76 L65 66 Z"/>
      <path class="mouth" d="${mouth}"/>
    </svg>`;
  }

  /* ---------- Home: path of lessons ---------- */
  function renderHome(root) {
    const subj = subjOf(SUBJ);
    const today = todayCount();
    const goal = S.dailyGoal;
    const pctGoal = Math.min(100, Math.round((100 * today) / goal));
    const cont = continueTarget();
    const left = goal - today;

    root.innerHTML = `
      <header class="topbar">
        <div class="logo"><span class="logo-mark">H</span><span>HayaatStudy</span></div>
        <div class="chips">
          <span class="chip" title="Experience points">⚡ ${S.xp}</span>
          <span class="chip streak${S.streak ? ' on' : ''}" title="Day streak">🔥 ${S.streak}</span>
          ${pomoChip()}
          <button class="chip" data-act="learn" aria-label="Learn hub">📚 Learn</button>
          <button class="chip" data-act="grown" aria-label="Grown-up area">🔒 Grown-ups</button>
        </div>
      </header>

      <section class="card hero">
        <div class="hero-text">
          <p class="eyebrow">Level ${level(S.xp)}</p>
          <h1>Hi ${esc(S.name)}! Ready to learn?</h1>
          <div class="xpbar" aria-label="Progress to next level"><i style="width:${S.xp % 100}%"></i></div>
          <p class="xp-why">⚡ <b>XP</b> comes from right answers: 10 each, +15 for finishing a lesson, +10 more for 3 stars.</p>
          ${(() => {
            const np = nextPrize();
            const won = (S.prizes || []).map((x) => PRIZES.find((p) => p.xp === x)).filter(Boolean);
            return `<p class="prize-line">${np
              ? `🎁 Next prize: ${np.emoji} <b>${esc(np.name)}</b> at ${np.xp} XP (${np.xp - S.xp} to go)`
              : '🏆 Every prize won!'}${won.length ? ` <span class="won">Won: ${won.map((p) => p.emoji).join(' ')}</span>` : ''}</p>`;
          })()}
          <p class="muted">${left <= 0 ? "Today's goal is met! 🎉" : `${left} more question${left === 1 ? '' : 's'} for today's goal`}</p>
          ${cont
            ? `<button class="btn primary big" data-act="continue" style="${colours(cont.subj)}">Continue · ${esc(cont.lesson.label)} ▸</button>`
            : '<button class="btn big" disabled>Every lesson done! 🎉</button>'}
        </div>
        <div class="hero-side">
          ${hoot(left <= 0 ? 'cheer' : 'happy', 'big')}
          <div class="ring" style="--p:${pctGoal}" aria-label="Daily goal"><span>${today}/${goal}</span></div>
        </div>
      </section>

      ${S.style ? '' : `<section class="card style-card">
        <p class="eyebrow">Find your way</p>
        <h2 class="anime-title">What works for you?</h2>
        <p class="muted">Two or three quick questions to find how you like to learn. No wrong answers.</p>
        <button class="btn primary" data-mode="style">Let's find out ▸</button>
      </section>`}

      <nav class="modes" aria-label="Ways to learn">
        ${modeCard('play', '🎮', 'Play', VIEW === 'home')}
        ${modeCard('learn', '📖', 'Learn', false)}
        ${modeCard('quick', '⚡', 'Quick check', false)}
        ${modeCard('map', '🗺️', 'My map', false)}
      </nav>

      <nav class="subjects" aria-label="Subjects">
        ${SUBJECTS.map((s) => `<button class="subj${s.id === SUBJ ? ' on' : ''}" style="${colours(s)}" data-subj="${s.id}"><span>${s.emoji}</span>${esc(s.name)}</button>`).join('')}
      </nav>

      <section class="path">
        ${subj.units.map((u) => unitHTML(subj, u)).join('')}
        <button class="btn wide" data-act="mixed" style="${colours(subj)}">🎲 Mixed practice · ${esc(subj.name)}</button>
      </section>
      <p class="foot muted">Progress saves on this device.</p>`;
  }

  function unitHTML(subj, u) {
    const lessons = lessonsOf(u);
    const done = lessons.filter((l) => isDone(l.id)).length;
    const nextId = (nextLesson(subj) || {}).id;
    const nodes = lessons.map((l, k) => {
      const stars = S.lessons[l.id]?.stars || 0;
      const open = isUnlocked(subj, l.id);
      const cls = stars ? 'done' : open ? 'open' : 'locked';
      return `<div class="node-wrap ${k % 2 ? 'right' : 'left'}">
        <button class="node ${cls}${l.id === nextId ? ' next' : ''}" data-lesson="${l.id}" ${open ? '' : 'disabled'}
          style="animation-delay:${k * 90}ms" aria-label="${esc(l.label)}${stars ? `, ${stars} stars` : ''}">${stars ? '✓' : k + 1}</button>
        <div class="stars" aria-hidden="true">${[1, 2, 3].map((n) => `<i class="${stars >= n ? 'on' : ''}">★</i>`).join('')}</div>
      </div>`;
    }).join('');
    return `<article class="unit" style="${colours(subj)}">
      <header>
        <span class="u-emoji">${u.emoji}</span>
        <div class="u-text"><h2>${esc(u.title)}</h2><p class="muted">${esc(u.blurb)}</p></div>
        <span class="u-prog">${done}/${lessons.length}</span>
        <button class="u-learn" data-explain="${u.id}" aria-label="Learn ${esc(u.title)}">Learn</button>
      </header>
      <div class="nodes">${nodes}</div>
    </article>`;
  }

  /* ---------- Lessons ---------- */
  function newSession(subj, unit, qs, lessonId, restart) {
    return { subj, unit, qs, lessonId, restart, i: 0, items: [], pending: 0, gain: 0, sel: null, typed: '', phase: 'q', feedback: null, start: Date.now(), result: null, combo: 0, bestCombo: 0 };
  }
  function startLesson(subj, lesson) {
    SESSION = newSession(subj, lesson.unit, window.HS_buildLesson(lesson.unit), lesson.id, () => startLesson(subj, lesson));
  }
  function startMixed(subj, count = 10, title = 'Mixed practice') {
    SESSION = newSession(subj, { title }, window.HS_buildMixed(subj, count), null, () => startMixed(subj, count, title));
  }
  function openLesson(id) {
    for (const subj of SUBJECTS) {
      const lesson = flatLessons(subj).find((l) => l.id === id);
      if (lesson) {
        if (isUnlocked(subj, id)) startLesson(subj, lesson);
        return;
      }
    }
  }

  const norm = (s) => String(s).toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z0-9'\- ]/g, '').replace(/\s+/g, ' ').trim();
  function evaluate(q, given) {
    if (q.type === 'mc') return { correct: given === q.answer, shown: q.options[q.answer] };
    if (q.type === 'num') {
      const v = parseFloat(String(given).replace(/[,£:\s]/g, ''));
      return { correct: !Number.isNaN(v) && Math.abs(v - q.answer) < 1e-6, shown: String(q.answer) };
    }
    const n = norm(given);
    const ok = n.length > 0 && ((q.accept || []).some((a) => n === norm(a)) || (q.keywords || []).some((k) => n.includes(norm(k))));
    return { correct: ok, shown: q.shown || (q.accept || [])[0] || '' };
  }

  function pickOption(i) {
    if (!SESSION || SESSION.phase !== 'q') return;
    SESSION.sel = i;
    document.querySelectorAll('.opt').forEach((b, k) => b.classList.toggle('sel', k === i));
    const btn = $('#checkBtn');
    if (btn) btn.disabled = false;
  }

  function check() {
    const q = SESSION.qs[SESSION.i];
    const base = { topic: q.topic, prompt: q.prompt, type: q.type };
    if (q.type === 'open') {
      const text = SESSION.typed.trim();
      if (text.length < 3) return;
      SESSION.items.push({ ...base, given: text, correct: null, shown: q.guide, tip: q.tip });
      SESSION.pending++;
      SESSION.feedback = { kind: 'open' };
    } else {
      let given;
      if (q.type === 'mc') {
        if (SESSION.sel == null) return;
        given = SESSION.sel;
      } else {
        given = SESSION.typed.trim();
        if (!given) return;
      }
      const r = evaluate(q, given);
      SESSION.items.push({ ...base, given: q.type === 'mc' ? q.options[given] : given, correct: r.correct, shown: r.shown, tip: q.tip });
      SESSION.feedback = { kind: 'auto', correct: r.correct, shown: r.shown };
      if (r.correct) {
        S.xp += 10;
        SESSION.gain += 10;
        SESSION.combo++;
        SESSION.bestCombo = Math.max(SESSION.bestCombo, SESSION.combo);
        flash(SESSION.combo >= 3 ? 'super' : 'hit');
      } else {
        SESSION.combo = 0;
        flash('miss');
      }
    }
    SESSION.phase = 'fb';
    touchStreak();
    save();
    render();
  }

  function next() {
    SESSION.i++;
    SESSION.sel = null;
    SESSION.typed = '';
    SESSION.phase = 'q';
    SESSION.feedback = null;
    if (SESSION.i >= SESSION.qs.length) return finish();
    render();
  }

  function recordAttempt(sess, secs) {
    S.attempts.push({ id: rid(), day: todayStr(), t: Date.now(), subject: sess.subj.id, unit: sess.unit.title, lessonId: sess.lessonId, secs, items: sess.items });
    save();
  }

  function finish() {
    const auto = SESSION.items.filter((x) => x.correct !== null);
    const right = auto.filter((x) => x.correct).length;
    const pct = auto.length ? Math.round((100 * right) / auto.length) : null;
    const stars = pct === null ? 1 : pct >= 90 ? 3 : pct >= 70 ? 2 : 1;
    const bonus = 15 + (stars === 3 ? 10 : 0);
    S.xp += bonus;
    SESSION.gain += bonus;
    if (SESSION.lessonId) {
      const prev = S.lessons[SESSION.lessonId]?.stars || 0;
      S.lessons[SESSION.lessonId] = { stars: Math.max(prev, stars), pct, day: todayStr() };
    }
    const secs = Math.round((Date.now() - SESSION.start) / 1000);
    recordAttempt(SESSION, secs);
    SESSION.result = { stars, pct, gain: SESSION.gain, pending: SESSION.pending, secs };
    SESSION.phase = 'done';
    render();
    if (stars >= 2) confetti();
  }

  /* ---------- Session screens ---------- */
  function feedbackHTML(q, f) {
    if (f.kind === 'open') {
      return `<div class="sheet sent"><div class="sheet-title">Sent to your grown-up ✓</div>
        <p class="sheet-body">They will mark it and you will see the result soon.</p>
        <button class="btn primary big" data-act="next">Continue ▸</button></div>`;
    }
    if (!f.correct) {
      return `<div class="sheet bad"><div class="sheet-title">Not quite</div>
        <p class="sheet-body">The answer is <b>${esc(f.shown)}</b>. ${esc(q.tip || '')}</p>
        <button class="btn primary big" data-act="next">Continue ▸</button></div>`;
    }
    return `<div class="sheet"><div class="sheet-title">${pick(['Brilliant!', 'Spot on!', 'Super work!', 'Nailed it!'])} +10 XP</div>
      <p class="sheet-body">${esc(q.tip || '')}</p>
      <button class="btn primary big" data-act="next">Continue ▸</button></div>`;
  }

  function renderSession(root) {
    if (SESSION.phase === 'done') return renderResult(root);
    const q = SESSION.qs[SESSION.i];
    const total = SESSION.qs.length;
    const fb = SESSION.phase === 'fb';
    const pct = Math.round((SESSION.i / total) * 100);

    let area;
    if (q.type === 'mc') {
      area = `<div class="opts">${q.options.map((o, i) => {
        let cls = i === SESSION.sel ? ' sel' : '';
        if (fb) cls = i === q.answer ? ' right' : i === SESSION.sel ? ' wrong' : '';
        return `<button class="opt${cls}" data-opt="${i}" ${fb ? 'disabled' : ''}><kbd>${'ABCD'[i]}</kbd><span>${esc(o)}</span></button>`;
      }).join('')}</div>`;
    } else if (q.type === 'open') {
      area = `<textarea id="ans" class="answer big-ta" rows="5" placeholder="Write your answer in full sentences…" ${fb ? 'disabled' : ''}>${esc(SESSION.typed)}</textarea>`;
    } else {
      area = `<input id="ans" class="answer" autocomplete="off" autocapitalize="off" spellcheck="false"
        inputmode="${q.type === 'num' ? 'decimal' : 'text'}" placeholder="${q.type === 'num' ? 'Type a number' : 'Type your answer'}"
        value="${esc(SESSION.typed)}" ${fb ? 'disabled' : ''}>`;
    }

    let foot;
    if (fb) {
      foot = feedbackHTML(q, SESSION.feedback);
    } else {
      const v = SESSION.typed.trim();
      const can = q.type === 'mc' ? SESSION.sel !== null : q.type === 'open' ? v.length >= 3 : v.length > 0;
      foot = `<button id="checkBtn" class="btn primary big" data-act="check" ${can ? '' : 'disabled'}>${q.type === 'open' ? 'Send to grown-up ✉️' : 'Check'}</button>`;
    }
    const mood = fb ? (SESSION.feedback.correct === false ? 'sad' : 'cheer') : 'think';
    const bubble = !fb ? 'Take your time!'
      : SESSION.feedback.kind === 'open' ? 'Brilliant effort!'
      : SESSION.feedback.correct ? 'Yes! Keep going!' : 'Nearly! Let us learn it.';

    root.innerHTML = `<div class="session" style="${colours(SESSION.subj)}">
      <header class="s-top">
        <button class="icon-btn" data-act="quit" aria-label="Leave lesson">✕</button>
        <div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><div class="bar-fill" style="width:${pct}%"></div></div>
        ${pomoChip()}
        ${SESSION.combo >= 2 ?`<span class="combo" key="${SESSION.combo}">🔥 x${SESSION.combo}</span>` : ''}
        <span class="s-count">${SESSION.i + 1}/${total}</span>
      </header>
      <main class="qwrap">
        <section class="qcard">
          <div class="q-meta">${esc(SESSION.unit.title)}</div>
          ${q.context ? `<div class="ctx">${esc(q.context)}</div>` : ''}
          <h2 class="prompt">${esc(q.prompt)}</h2>
          ${area}
        </section>
        <div class="mascot-row">${hoot(mood, 'small')}<span class="bubble">${bubble}</span></div>
      </main>
      <footer class="s-foot">${foot}</footer>
    </div>`;

    const input = $('#ans');
    if (input && !fb) input.focus();
  }

  function renderResult(root) {
    const R = SESSION.result;
    const title = R.stars === 3 ? 'Superstar!' : R.stars === 2 ? 'Great work!' : 'Lesson complete!';
    root.innerHTML = `<div class="result"><div class="result-card" style="${colours(SESSION.subj)}">
      ${hoot(R.stars >= 2 ? 'cheer' : 'happy', 'big')}
      <h1>${title}</h1>
      <div class="stars-big">${[1, 2, 3].map((n, k) => `<span class="sb${R.stars >= n ? ' on' : ''}" style="animation-delay:${k * 180}ms">★</span>`).join('')}</div>
      <div class="stats">
        <div><b class="count" data-to="${R.gain}">+0</b><span>XP earned</span></div>
        <div><b>${R.pct == null ? '—' : `${R.pct}%`}</b><span>Accuracy</span></div>
        <div><b>${fmtTime(R.secs)}</b><span>Time</span></div>
      </div>
      ${R.pending ? `<p class="note">✉️ ${R.pending} written answer${R.pending === 1 ? '' : 's'} sent to your grown-up to mark.</p>` : ''}
      <div class="row">
        <button class="btn ghost" data-act="home">Back to path</button>
        <button class="btn primary" data-act="again">Practise again</button>
      </div>
    </div></div>`;
    const c = root.querySelector('.count');
    if (c) countUp(c);
  }

  function countUp(el) {
    const to = +el.dataset.to;
    const t0 = performance.now();
    const step = (t) => {
      const k = Math.min(1, (t - t0) / 900);
      el.textContent = `+${Math.round(to * k)}`;
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /* ---------- Feedback effects ---------- */
  // Anime-style impact flash: 'hit', 'super' (combo) or 'miss'
  function flash(kind) {
    const f = document.createElement('div');
    f.className = `flash ${kind}`;
    f.innerHTML = kind === 'miss' ? '<span>MISS</span>' : kind === 'super' ? '<span>COMBO!</span>' : '<span>HIT!</span>';
    document.body.appendChild(f);
    setTimeout(() => f.remove(), 700);
  }

  function confetti() {
    const cv = $('#confetti');
    const ctx = cv.getContext('2d');
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = window.innerWidth * dpr;
    cv.height = window.innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const colours = ['#ff8a3d', '#14b8a6', '#ec4899', '#7c5cff', '#ffc53d', '#22c55e'];
    const parts = Array.from({ length: 140 }, () => ({
      x: window.innerWidth / 2 + (Math.random() - 0.5) * 120,
      y: window.innerHeight * 0.35,
      vx: (Math.random() - 0.5) * 12,
      vy: -Math.random() * 12 - 4,
      g: 0.25 + Math.random() * 0.1,
      r: 4 + Math.random() * 5,
      c: colours[(Math.random() * colours.length) | 0],
      rot: Math.random() * 6,
      vr: (Math.random() - 0.5) * 0.3,
    }));
    let frames = 0;
    (function tick() {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      parts.forEach((p) => {
        p.vy += p.g;
        p.vx *= 0.99;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.c;
        ctx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r);
        ctx.restore();
      });
      frames++;
      if (frames < 220) requestAnimationFrame(tick);
      else ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    })();
  }

  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2300);
  }

  /* ---------- Grown-up gate (PIN) ---------- */
  function pinGate() {
    return new Promise((resolve) => {
      const setting = !S.pin;
      const wrap = document.createElement('div');
      wrap.className = 'modal';
      wrap.innerHTML = `<div class="modal-card" role="dialog" aria-modal="true">
        <h3>${setting ? 'Choose a grown-up PIN' : 'Grown-up check'}</h3>
        <p class="muted">${setting ? 'Pick 4 digits. You will need them to get back in.' : 'Enter your 4-digit PIN.'}</p>
        <input class="pin" id="pin" type="password" inputmode="numeric" maxlength="4" autocomplete="off" aria-label="PIN">
        <p class="err" id="pinerr"></p>
        <div class="row"><button class="btn ghost" data-m="cancel">Cancel</button><button class="btn primary" data-m="ok">OK</button></div>
      </div>`;
      document.body.appendChild(wrap);
      const input = wrap.querySelector('#pin');
      const err = wrap.querySelector('#pinerr');
      const close = (ok) => { wrap.remove(); resolve(ok); };
      const submit = () => {
        const v = input.value.replace(/\D/g, '');
        if (v.length !== 4) { err.textContent = 'Please enter 4 digits.'; return; }
        if (setting) { S.pin = v; save(); return close(true); }
        if (v === S.pin) return close(true);
        err.textContent = 'That PIN is not right. Try again.';
        input.value = '';
      };
      wrap.addEventListener('click', (e) => {
        const m = e.target.dataset.m;
        if (m === 'ok') submit();
        if (m === 'cancel' || e.target === wrap) close(false);
      });
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') submit();
        if (e.key === 'Escape') close(false);
      });
      setTimeout(() => input.focus(), 50);
    });
  }

  function openGrown() {
    pinGate().then((ok) => {
      if (!ok) return;
      SESSION = null;
      VIEW = 'parent';
      render();
    });
  }

  /* ---------- Learn hub and explainer steps ---------- */
  function findUnit(id) {
    for (const subj of SUBJECTS) {
      const u = subj.units.find((x) => x.id === id);
      if (u) return { subj, unit: u };
    }
    return null;
  }

  function renderLearn(root) {
    const res = window.HS_LEARN.resources;
    const sections = SUBJECTS.map((s) => `
      <section class="learn-sec" style="${colours(s)}">
        <h2 class="learn-h">${s.emoji} ${esc(s.name)}</h2>
        <div class="learn-grid">
          ${s.units.map((u) => `<button class="learn-card" data-explain="${u.id}">
            <span class="u-emoji">${u.emoji}</span><span><b>${esc(u.title)}</b><small>${esc(u.blurb)}</small></span></button>`).join('')}
        </div>
      </section>`).join('');
    root.innerHTML = `
      <header class="topbar">
        <button class="btn sm ghost" data-act="home">← Back</button>
        <div class="logo"><span class="logo-mark">L</span><span>Learn</span></div>
      </header>
      <section class="card">
        <p class="eyebrow">Learn first, then play</p>
        <h1 class="anime-title">Tap a topic</h1>
        <p class="muted">Each topic has a quick explainer with a worked example. Read it, then take on the lesson.</p>
      </section>
      ${sections}
      <section class="card">
        <h2 class="learn-h">📎 Extra practice</h2>
        <p class="muted">Outside sites for more practice. Opening them leaves HayaatStudy.</p>
        <div class="res-list">
          ${res.map((r) => `<div class="res">
            <b>${esc(r.name)}</b> <span class="pill">${esc(r.subject)}</span>
            <p class="muted">${esc(r.note)}</p>
            <a class="btn sm ghost" href="${r.url}" target="_blank" rel="noopener noreferrer">Open ↗</a>
            ${(r.links || []).map((l) => `<a class="btn sm ghost" href="${l.url}" target="_blank" rel="noopener noreferrer">${esc(l.label)} ↗</a>`).join('')}
          </div>`).join('')}
        </div>
      </section>`;
  }

  let explainer = null;
  function openExplainer(unitId) {
    const found = findUnit(unitId);
    const ex = window.HS_LEARN.explainers[unitId];
    if (!found || !ex) return;
    // "Example lover" style opens straight at the worked example
    const start = S.style === 'example' ? ex.points.length : 0;
    explainer = { unitId, subj: found.subj, unit: found.unit, ex, step: start, showExample: false };
    drawExplainer();
  }
  function closeExplainer() {
    explainer = null;
    const m = $('#explain');
    if (m) m.remove();
  }
  function drawExplainer() {
    const e = explainer;
    const total = e.ex.points.length;
    let wrap = $('#explain');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.id = 'explain';
      wrap.className = 'modal';
      document.body.appendChild(wrap);
    }
    const isLast = e.step >= total;
    const body = isLast
      ? `<div class="ex-example">
          ${window.HS_LEARN.traps[e.unitId] ? `<p class="ex-trap">⚠️ Watch out: ${esc(window.HS_LEARN.traps[e.unitId])}</p>` : ''}
          <p class="eyebrow">Worked example</p>
          <p class="ex-q">${esc(e.ex.example.q)}</p>
          <button class="btn ghost sm" data-x="reveal">${e.showExample ? 'Hide answer' : 'Show the answer'}</button>
          ${e.showExample ? `<p class="ex-a"><b>${esc(e.ex.example.a)}</b></p><p class="muted">${esc(e.ex.example.how)}</p>` : ''}
        </div>`
      : `<p class="ex-point">${esc(e.ex.points[e.step])}</p>`;
    wrap.innerHTML = `<div class="modal-card explain-card" role="dialog" aria-modal="true" style="${colours(e.subj)}">
      <button class="icon-btn ex-close" data-x="close" aria-label="Close">✕</button>
      <p class="eyebrow">${esc(e.unit.emoji)} ${esc(e.unit.title)}</p>
      <h2 class="anime-title ex-title">${isLast ? 'Ready to try?' : 'Learn it'}</h2>
      ${e.step === 0 ? `<p class="muted">${esc(e.ex.summary)}</p>` : ''}
      <div class="ex-body" key="${e.step}">${body}</div>
      <div class="dots">${Array.from({ length: total + 1 }, (_, i) => `<i class="${i === e.step ? 'on' : ''}"></i>`).join('')}</div>
      <div class="row">
        <button class="btn ghost" data-x="prev" ${e.step === 0 ? 'disabled' : ''}>◂ Back</button>
        ${isLast
          ? `<button class="btn primary" data-x="play">Play ▸</button>`
          : `<button class="btn primary" data-x="next">Next ▸</button>`}
      </div>
    </div>`;
    wrap.onclick = (ev) => {
      const b = ev.target.closest('[data-x]');
      if (ev.target === wrap) return closeExplainer();
      if (!b) return;
      const a = b.dataset.x;
      if (a === 'close') return closeExplainer();
      if (a === 'next') { e.step++; return drawExplainer(); }
      if (a === 'prev') { e.step--; return drawExplainer(); }
      if (a === 'reveal') { e.showExample = !e.showExample; return drawExplainer(); }
      if (a === 'play') {
        const lesson = lessonsOf(e.unit)[0];
        closeExplainer();
        VIEW = 'home';
        SUBJ = e.subj.id;
        if (isUnlocked(e.subj, lesson.id)) startLesson(e.subj, lesson);
        else toast('Finish the lesson before this one to unlock it');
        render();
      }
    };
  }

  /* ---------- Ways of learning: modes and the "what works for you" check ---------- */
  function modeCard(key, icon, label, on) {
    const best = S.style && (S.style === 'play' ? 'play' : 'learn') === key;
    return `<button class="mode${on ? ' on' : ''}${best ? ' best' : ''}" data-mode="${key}">
      <span>${icon}</span>${label}${best ? '<small>Best for you</small>' : ''}</button>`;
  }
  function setMode(m) {
    SESSION = null;
    if (m === 'quick') { startMixed(subjOf(SUBJ), 5, 'Quick check'); return render(); }
    if (m === 'style') { STYLE_STEP = 0; STYLE_TALLY = []; }
    VIEW = m === 'play' || m === 'home' ? 'home' : m;
    render();
  }

  const STYLE_QS = [
    { q: 'When you meet something new, what helps most?', o: [['A clear step-by-step explanation', 'read'], ['A worked example to copy', 'example'], ['Having a go and seeing what happens', 'play']] },
    { q: 'Which feels best when you are stuck on a question?', o: [['Reading a clue and working it out', 'read'], ['Seeing how someone else solved it', 'example'], ['Trying again quickly for points', 'play']] },
    { q: 'How do you like to finish a session?', o: [['A short summary of what I learned', 'read'], ['Checking my answers against the working', 'example'], ['Seeing my stars and XP go up', 'play']] },
  ];
  const STYLE_INFO = {
    read: { name: 'Step-by-step reader', text: 'You like clear steps. Learn mode takes you through one idea at a time.' },
    example: { name: 'Example lover', text: 'You learn fastest from worked examples. Learn mode opens with the example first.' },
    play: { name: 'Quick-fire player', text: 'You like having a go and racing for stars. Play mode is your path.' },
  };
  let STYLE_STEP = 0;
  let STYLE_TALLY = [];

  function renderStyle(root) {
    if (STYLE_STEP >= STYLE_QS.length) {
      const counts = {};
      STYLE_TALLY.forEach((k) => { counts[k] = (counts[k] || 0) + 1; });
      const best = ['read', 'example', 'play'].sort((a, b) => (counts[b] || 0) - (counts[a] || 0))[0];
      S.style = best;
      save();
      const info = STYLE_INFO[best];
      root.innerHTML = `<section class="card style-card">
        <p class="eyebrow">Your learning style</p>
        <h1 class="anime-title">${info.name}</h1>
        <p class="muted">${info.text}</p>
        <p class="muted">You can retake this from the grown-up area any time.</p>
        <button class="btn primary big" data-mode="home">Let's go ▸</button>
      </section>`;
      return;
    }
    const Q = STYLE_QS[STYLE_STEP];
    root.innerHTML = `<header class="topbar">
        <button class="btn sm ghost" data-mode="home">← Back</button>
        <div class="logo"><span class="logo-mark">?</span><span>Find my way</span></div>
      </header>
      <section class="card style-card">
        <p class="eyebrow">Question ${STYLE_STEP + 1} of ${STYLE_QS.length}</p>
        <h2 class="anime-title">${esc(Q.q)}</h2>
        <div class="opts">${Q.o.map((o, i) => `<button class="opt" data-style="${o[1]}"><kbd>${'ABC'[i]}</kbd><span>${esc(o[0])}</span></button>`).join('')}</div>
      </section>`;
  }

  /* ---------- My map: where she is, and what to focus on ---------- */
  function topicStats() {
    const m = {};
    S.attempts.forEach((a) => a.items.forEach((it) => {
      if (it.correct !== true && it.correct !== false) return;
      const k = it.topic || a.unit;
      m[k] = m[k] || { n: 0, r: 0 };
      m[k].n++;
      if (it.correct) m[k].r++;
    }));
    return m;
  }

  function renderMap(root) {
    const ts = topicStats();
    const focus = [];
    const sections = SUBJECTS.map((s) => {
      const rows = s.units.map((u) => {
        const st = ts[u.title];
        const lessons = lessonsOf(u);
        const done = lessons.filter((l) => isDone(l.id)).length;
        let cls = 'new';
        let status = done ? 'Getting started' : 'New';
        let acc = null;
        if (st && st.n >= 3) {
          acc = Math.round((100 * st.r) / st.n);
          cls = acc >= 85 ? 'strong' : acc >= 65 ? 'mid' : 'focus';
          status = acc >= 85 ? 'Strong' : acc >= 65 ? 'Getting there' : 'Focus';
          if (acc < 65) focus.push({ s, u, acc });
        }
        return `<div class="mrow ${cls}">
          <span class="u-emoji sm">${u.emoji}</span>
          <div class="mtxt"><b>${esc(u.title)}</b>
            <div class="meter"><i style="width:${Math.round((100 * done) / lessons.length)}%"></i></div>
            <small class="muted">${done}/${lessons.length} lessons${acc == null ? '' : ` · ${acc}% right`}</small></div>
          <span class="mstat">${status}</span>
        </div>`;
      }).join('');
      return `<section class="learn-sec" style="${colours(s)}"><h2 class="learn-h">${s.emoji} ${esc(s.name)}</h2>${rows}</section>`;
    }).join('');
    focus.sort((a, b) => a.acc - b.acc);
    const next = continueTarget();
    const totalStars = Object.values(S.lessons).reduce((n, l) => n + (l.stars || 0), 0);
    root.innerHTML = `<header class="topbar">
        <button class="btn sm ghost" data-mode="home">← Back</button>
        <div class="logo"><span class="logo-mark">M</span><span>My map</span></div>
      </header>
      <section class="card">
        <p class="eyebrow">Where I am now</p>
        <h1 class="anime-title">${Object.values(S.lessons).length} lessons done · ${totalStars} ★</h1>
        <p class="muted">Focus areas are topics where recent answers have been under 65% right. Green means you are doing well.</p>
        <div class="focus-list">${focus.length
          ? focus.slice(0, 3).map((f) => `<span class="chip focus-chip">🎯 ${esc(f.u.title)} · ${f.acc}%</span>`).join('')
          : '<span class="chip">No focus areas yet. Keep going!</span>'}</div>
        ${next ? `<button class="btn primary big" data-act="continue" style="${colours(next.subj)}">Next up · ${esc(next.lesson.label)} ▸</button>` : ''}
      </section>
      ${sections}`;
  }

  /* ---------- Pomodoro: only switched on from the grown-up area ---------- */
  const fmt = (ms) => {
    const s = Math.max(0, Math.ceil(ms / 1000));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  };
  function pomoChip() {
    const p = S.pomo;
    if (!p || !p.on) return '';
    return `<span class="chip pomo${p.phase === 'break' ? ' brk' : ''}" data-pomo>${p.phase === 'break' ? '☕' : '🍅'} ${fmt((p.endsAt || 0) - Date.now())}</span>`;
  }
  function showBreak() {
    const d = document.createElement('div');
    d.id = 'breakov';
    d.className = 'breakov';
    d.innerHTML = `<div class="break-card">
      ${hoot('cheer', 'big')}
      <p class="eyebrow">Break time</p>
      <h2 class="anime-title">Stretch and breathe</h2>
      <p class="muted">Get some water, look out of a window. The next round starts soon.</p>
      <div class="break-time" data-breaktime></div>
      <button class="btn ghost sm" data-act="pomo-skip">Grown-up: skip break</button>
    </div>`;
    document.body.appendChild(d);
  }
  function pomoTick() {
    const p = S.pomo;
    const ov = $('#breakov');
    if (!p || !p.on) {
      document.querySelectorAll('[data-pomo]').forEach((e) => e.remove());
      if (ov) ov.remove();
      return;
    }
    if (!p.endsAt) { p.phase = 'work'; p.endsAt = Date.now() + p.workMin * 60000; save(); }
    if (Date.now() >= p.endsAt) {
      p.phase = p.phase === 'work' ? 'break' : 'work';
      p.endsAt = Date.now() + (p.phase === 'work' ? p.workMin : p.breakMin) * 60000;
      save();
      toast(p.phase === 'break' ? 'Break time! Stretch and have some water.' : 'Back to work. One more round!');
      render();
      return;
    }
    const left = p.endsAt - Date.now();
    document.querySelectorAll('[data-pomo]').forEach((e) => {
      e.textContent = `${p.phase === 'break' ? '☕' : '🍅'} ${fmt(left)}`;
    });
    if (p.phase === 'break') {
      if (!ov) showBreak();
      const t = $('#breakov [data-breaktime]');
      if (t) t.textContent = fmt(left);
    } else if (ov) {
      ov.remove();
    }
  }
  function pomoSkip() {
    pinGate().then((ok) => {
      if (!ok) return;
      S.pomo.phase = 'work';
      S.pomo.endsAt = Date.now() + S.pomo.workMin * 60000;
      save();
      const ov = $('#breakov');
      if (ov) ov.remove();
      toast('Break skipped by a grown-up');
      render();
    });
  }

  /* ---------- Study lock (grown-up switches it on) ----------
   A web page cannot stop a tablet switching to another app. So when the lock is on,
   the app counts every time she leaves it, and on her return it stops until a grown-up
   enters the PIN. For a real lock use Guided Access (iPad) or Screen Pinning (Android). */
  let away = false;
  function showLock() {
    if ($('#lockov')) return;
    const d = document.createElement('div');
    d.id = 'lockov';
    d.className = 'breakov';
    d.innerHTML = `<div class="break-card">
      ${hoot('happy', 'big')}
      <p class="eyebrow">Study time</p>
      <h2 class="anime-title">Back to your learning</h2>
      <p class="muted">The app was left during study time. A grown-up unlocks it to carry on.</p>
      <button class="btn primary" data-act="unlock">Grown-up: unlock</button>
    </div>`;
    document.body.appendChild(d);
  }
  function unlockLock() {
    pinGate().then((ok) => {
      if (!ok) return;
      const d = $('#lockov');
      if (d) d.remove();
      toast('Unlocked by a grown-up');
    });
  }
  document.addEventListener('visibilitychange', () => {
    if (!S.lock) return;
    if (document.hidden) { away = true; return; }
    if (away) {
      away = false;
      S.leaves = (S.leaves || 0) + 1;
      save();
      showLock();
    }
  });

  /* ---------- Shared API for the grown-up area ---------- */
  const api = {
    state: () => S,
    save,
    toast,
    confetti,
    rerender: () => render(),
    go(view) { VIEW = view; SESSION = null; render(); },
    replace(obj) { S = Object.assign(defaults(), obj); save(); },
    reset() { const pin = S.pin; S = defaults(); S.pin = pin; save(); },
  };

  /* ---------- Rendering and events ---------- */
  function render() {
    const root = $('#app');
    root.dataset.view = SESSION ? 'session' : VIEW;
    if (SESSION) renderSession(root);
    else if (VIEW === 'parent') window.HSParent.render(root, api);
    else if (VIEW === 'learn') renderLearn(root);
    else if (VIEW === 'map') renderMap(root);
    else if (VIEW === 'style') renderStyle(root);
    else renderHome(root);
  }

  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act],[data-subj],[data-lesson],[data-opt],[data-explain],[data-mode],[data-style]');
    if (!el || el.disabled) return;
    if (el.hasAttribute('data-explain')) return openExplainer(el.dataset.explain);
    if (el.hasAttribute('data-mode')) return setMode(el.dataset.mode);
    if (el.hasAttribute('data-style')) { STYLE_TALLY.push(el.dataset.style); STYLE_STEP++; return render(); }
    if (el.dataset.act === 'pomo-skip') return pomoSkip();
    if (el.dataset.act === 'unlock') return unlockLock();
    if (el.hasAttribute('data-opt')) return pickOption(+el.dataset.opt);
    if (el.hasAttribute('data-subj')) { SUBJ = el.dataset.subj; return render(); }
    if (el.hasAttribute('data-lesson')) { openLesson(el.dataset.lesson); return render(); }
    switch (el.dataset.act) {
      case 'grown': return openGrown();
      case 'learn': VIEW = 'learn'; SESSION = null; return render();
      case 'continue': { const c = continueTarget(); if (c) startLesson(c.subj, c.lesson); return render(); }
      case 'mixed': startMixed(subjOf(SUBJ)); return render();
      case 'quit':
        if (SESSION && SESSION.items.length) recordAttempt(SESSION, Math.round((Date.now() - SESSION.start) / 1000));
        SESSION = null;
        return render();
      case 'check': return check();
      case 'next': return next();
      case 'home': SESSION = null; VIEW = 'home'; return render();
      case 'again': SESSION.restart(); return render();
    }
  });

  document.addEventListener('input', (e) => {
    if (!SESSION || e.target.id !== 'ans' || SESSION.phase !== 'q') return;
    const v = e.target.value;
    SESSION.typed = v;
    const q = SESSION.qs[SESSION.i];
    const btn = $('#checkBtn');
    if (btn) btn.disabled = q.type === 'open' ? v.trim().length < 3 : !v.trim();
  });

  document.addEventListener('keydown', (e) => {
    if (!SESSION || e.key !== 'Enter' || e.target.tagName === 'TEXTAREA') return;
    if (SESSION.phase === 'fb') { e.preventDefault(); return next(); }
    const btn = $('#checkBtn');
    if (btn && !btn.disabled) { e.preventDefault(); check(); }
  });

  // Shared helpers for the grown-up area
  window.HS = { esc, todayStr, dayDiff, fmtTime, level, SUBJECTS, flatLessons, isDone };
  setInterval(pomoTick, 1000);
  render();
})();
