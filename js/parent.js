/* HayaatStudy — grown-up area: marking queue, progress metrics and settings. */
(function () {
  'use strict';

  const HS = window.HS;
  const esc = HS.esc;
  let TAB = 'overview';

  const scored = (list) => list.filter((i) => i.correct === true || i.correct === false);
  const pct = (list) => {
    const s = scored(list);
    return s.length ? Math.round((100 * s.filter((i) => i.correct).length) / s.length) : null;
  };
  const ago = (day) => HS.dayDiff(HS.todayStr(), day);
  const subjOf = (id) => HS.SUBJECTS.find((s) => s.id === id) || { name: id, color: '#7c5cff' };

  function allItems(S) {
    const out = [];
    S.attempts.forEach((a) => a.items.forEach((it, idx) => out.push({
      ...it, attemptId: a.id, idx, day: a.day, subject: a.subject, secs: a.secs,
    })));
    return out;
  }

  function metrics(S) {
    const all = allItems(S);
    const sc = scored(all);
    const week = sc.filter((i) => ago(i.day) < 7);
    const prev = sc.filter((i) => ago(i.day) >= 7 && ago(i.day) < 14);

    const trend = [];
    for (let d = 13; d >= 0; d--) {
      const day = HS.todayStr(new Date(Date.now() - d * 86400000));
      const list = sc.filter((i) => i.day === day);
      trend.push({ day, pct: pct(list), n: list.length });
    }

    const weekSecs = S.attempts.filter((a) => ago(a.day) < 7).reduce((n, a) => n + (a.secs || 0), 0);

    const subjects = HS.SUBJECTS.map((s) => {
      const flat = HS.flatLessons(s);
      const list = sc.filter((i) => i.subject === s.id);
      return {
        id: s.id, name: s.name, color: s.color, acc: pct(list), n: list.length,
        done: flat.filter((l) => HS.isDone(l.id)).length, total: flat.length,
      };
    });

    const topicMap = new Map();
    sc.forEach((i) => {
      const k = i.topic || 'Other';
      if (!topicMap.has(k)) topicMap.set(k, []);
      topicMap.get(k).push(i);
    });
    const topics = [...topicMap.entries()]
      .map(([name, list]) => ({ name, n: list.length, acc: pct(list) }))
      .sort((a, b) => (a.acc ?? 101) - (b.acc ?? 101));

    return {
      all, sc, week, prev, trend, weekSecs, subjects, topics,
      lessonsTotal: subjects.reduce((n, s) => n + s.total, 0),
      lessonsDone: subjects.reduce((n, s) => n + s.done, 0),
      pending: all.filter((i) => i.correct === null),
      wrongRecent: sc.filter((i) => i.correct === false && ago(i.day) < 14).reverse().slice(0, 8),
    };
  }

  /* ---------- Views ---------- */
  const kpi = (label, value, sub) => `<div class="kpi"><span>${label}</span><b>${value}</b><small>${sub}</small></div>`;

  function trendChart(trend) {
    const W = 560, H = 190, pad = 14, bw = (W - pad * 2) / trend.length;
    const bars = trend.map((t, i) => {
      const x = pad + i * bw + bw * 0.15;
      const w = bw * 0.7;
      const h = t.pct == null ? 4 : Math.max(4, ((H - 50) * t.pct) / 100);
      const y = H - 30 - h;
      const col = t.pct == null ? 'var(--line)' : t.pct >= 85 ? 'var(--green)' : t.pct >= 65 ? '#ffb703' : 'var(--red)';
      const label = `${t.day.slice(8)}/${t.day.slice(5, 7)}`;
      return `<g>
        <rect class="bar" style="animation-delay:${i * 40}ms" x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${col}"><title>${label}: ${t.pct == null ? 'no marks' : t.pct + '%'}</title></rect>
        ${i % 2 === 0 ? `<text class="ax" x="${x + w / 2}" y="${H - 10}" text-anchor="middle">${label}</text>` : ''}
        ${t.pct != null ? `<text class="val" x="${x + w / 2}" y="${y - 6}" text-anchor="middle">${t.pct}%</text>` : ''}
      </g>`;
    }).join('');
    return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Accuracy for the last 14 days">${bars}</svg>`;
  }

  function overview(S, m) {
    const acc = pct(m.sc);
    const wk = pct(m.week);
    const pv = pct(m.prev);
    const delta = wk != null && pv != null ? wk - pv : null;
    const toNext = 100 - (S.xp % 100);
    const msg = delta == null
      ? 'A comparison with last week will appear once there is practice in both weeks.'
      : delta > 0 ? `Up ${delta} points on last week. Brilliant progress.`
      : delta < 0 ? `Down ${-delta} points on last week. Check Topics for what to revisit.`
      : 'Steady, the same as last week.';
    const deltaTxt = delta == null ? 'overall'
      : `<em class="${delta > 0 ? 'up' : delta < 0 ? 'down' : ''}">${delta > 0 ? '▲' : delta < 0 ? '▼' : '■'} ${Math.abs(delta)} pts</em> vs last week`;
    const subjRows = m.subjects.map((s) => `<div class="srow">
        <div class="srow-top"><span class="dot" style="background:${s.color}"></span><b>${esc(s.name)}</b>
        <span class="muted">${s.acc == null ? 'No marked answers yet' : `${s.acc}% accuracy · ${s.n} questions`}</span></div>
        <div class="meter"><i style="width:${s.acc || 0}%;background:${s.color}"></i></div>
        <small class="muted">Lessons completed: ${s.done}/${s.total}</small>
      </div>`).join('');

    return `
      <div class="kpis">
        ${kpi('Accuracy', acc == null ? '—' : `${acc}%`, deltaTxt)}
        ${kpi('Questions this week', m.week.length, `${m.sc.length} marked in total`)}
        ${kpi('Level', HS.level(S.xp), `${S.xp} XP · ${toNext} to next level`)}
        ${kpi('Day streak', S.streak, `Best streak: ${S.bestStreak}`)}
        ${kpi('Lessons done', `${m.lessonsDone}/${m.lessonsTotal}`, 'across all subjects')}
        ${kpi('Time this week', `${Math.round(m.weekSecs / 60)} min`, `Daily goal: ${S.dailyGoal} questions`)}
      </div>
      <div class="callout">${esc(msg)}</div>
      ${m.pending.length ? `<button class="btn primary big" data-pa="tab" data-tab="marking">✏️ ${m.pending.length} answer${m.pending.length === 1 ? '' : 's'} waiting to be marked</button>` : ''}
      <section class="card"><h3>Last 14 days</h3>
        ${m.sc.length ? trendChart(m.trend) : '<p class="muted">The chart fills in after the first marked answers.</p>'}
      </section>
      <section class="card"><h3>By subject</h3>${subjRows}</section>`;
  }

  function marking(m) {
    const pendingHTML = m.pending.length
      ? m.pending.map((i) => {
        const s = subjOf(i.subject);
        return `<article class="qitem card" data-card style="--c:${s.color}">
          <div class="qhead"><span class="pill">${esc(s.name)}</span><span class="muted">${esc(i.topic || '')} · ${esc(i.day)}</span></div>
          <p class="qprompt">${esc(i.prompt)}</p>
          <div class="given"><small class="muted">Hayaat wrote</small><br>${esc(i.given)}</div>
          <details><summary>Model answer and what to look for</summary>
            <p>${esc(i.shown || '')}</p><p class="muted">${esc(i.tip || '')}</p></details>
          <input class="note-in" data-note maxlength="200" placeholder="Optional comment for Hayaat, e.g. Great use of evidence!">
          <div class="row">
            <button class="btn good" data-pa="mark" data-v="1" data-att="${i.attemptId}" data-idx="${i.idx}">✓ Correct · +10 XP</button>
            <button class="btn ghost" data-pa="mark" data-v="0" data-att="${i.attemptId}" data-idx="${i.idx}">✗ Not yet</button>
          </div>
        </article>`;
      }).join('')
      : '<div class="card empty"><div class="big-emoji">🎉</div><h3>All caught up</h3><p class="muted">Hayaat\'s written answers appear here for you to mark.</p></div>';

    const recent = m.wrongRecent.length
      ? `<h3 style="margin:18px 0 6px">Recent wrong answers</h3>
         <p class="muted" style="margin-bottom:10px">Tap if you think Hayaat was right.</p>` +
         m.wrongRecent.map((i) => {
           const s = subjOf(i.subject);
           return `<div class="card qitem">
             <div class="qhead"><span class="pill">${esc(s.name)}</span><span class="muted">${esc(i.day)}</span></div>
             <p class="qprompt">${esc(i.prompt)}</p>
             <p class="muted">Hayaat: ${esc(i.given)} · Answer: ${esc(i.shown)}</p>
             <button class="btn sm ghost" data-pa="override" data-att="${i.attemptId}" data-idx="${i.idx}">Mark as correct</button>
           </div>`;
         }).join('')
      : '';
    return pendingHTML + recent;
  }

  function topics(m) {
    const weak = m.topics.filter((t) => t.n >= 3 && t.acc < 65).slice(0, 3);
    const rows = m.topics.map((t) => {
      const [label, cls] = t.n < 3 ? ['Not enough yet', 'muted']
        : t.acc >= 85 ? ['Secure', 'ok']
        : t.acc >= 65 ? ['Developing', 'warn'] : ['Needs practice', 'bad'];
      return `<tr><td>${esc(t.name)}</td><td class="num">${t.n}</td><td class="num">${t.acc == null ? '—' : `${t.acc}%`}</td><td><span class="pill ${cls}">${label}</span></td></tr>`;
    }).join('');
    const callout = weak.length
      ? `<div class="callout bad"><b>Focus next:</b> ${weak.map((w) => `${esc(w.name)} (${w.acc}%)`).join(', ')}. Try those lessons on the Learn path.</div>`
      : '<div class="callout ok">No weak spots flagged yet. Keep going!</div>';
    return `${callout}
      <section class="card">
        <p class="muted">Secure = 85% or more · Developing = 65–84% · Needs practice = under 65%. A topic needs at least 3 marked answers.</p>
        ${rows ? `<div style="overflow-x:auto"><table class="tbl"><thead><tr><th>Topic</th><th class="num">Qs</th><th class="num">Accuracy</th><th>Status</th></tr></thead><tbody>${rows}</tbody></table></div>`
          : '<p class="muted">No marked answers yet.</p>'}
      </section>`;
  }

  function history(S) {
    const rows = S.attempts.slice(-40).reverse().map((a) => {
      const sc = scored(a.items);
      const right = sc.filter((i) => i.correct).length;
      const waiting = a.items.filter((i) => i.correct === null).length;
      return `<tr><td>${esc(a.day)}</td><td>${esc(subjOf(a.subject).name)}</td><td>${esc(a.unit)}</td>
        <td class="num">${sc.length ? `${right}/${sc.length}` : '—'}</td><td class="num">${HS.fmtTime(a.secs)}</td>
        <td class="num">${waiting ? `⏳ ${waiting}` : ''}</td></tr>`;
    }).join('');
    return `<section class="card"><h3>Recent practice</h3>
      ${rows ? `<div style="overflow-x:auto"><table class="tbl"><thead><tr><th>Date</th><th>Subject</th><th>Topic</th><th class="num">Score</th><th class="num">Time</th><th class="num">Waiting</th></tr></thead><tbody>${rows}</tbody></table></div>`
        : '<p class="muted">No practice recorded yet.</p>'}
    </section>`;
  }

  function settings(S) {
    return `
      <section class="card form"><h3>Hayaat's profile</h3>
        <label>Name<input id="p-name" value="${esc(S.name)}" maxlength="20"></label>
        <label>Daily goal (questions a day)<input id="p-goal" type="number" min="3" max="60" value="${S.dailyGoal}"></label>
        <button class="btn primary" data-pa="save-settings">Save</button>
      </section>
      <section class="card form"><h3>Grown-up PIN</h3>
        <label>New 4-digit PIN<input id="p-pin" type="password" inputmode="numeric" maxlength="4" autocomplete="off"></label>
        <button class="btn" data-pa="save-pin">Change PIN</button>
        <p class="muted">The PIN keeps this area away from Hayaat. It is a simple gate, not a secure lock.</p>
      </section>
      <section class="card form"><h3>Pomodoro timer</h3>
        <p class="muted">Only a grown-up can switch this on or off. Hayaat sees a timer, then a break when each work round ends.</p>
        <p>Status: <b>${S.pomo.on ? 'On 🍅' : 'Off'}</b></p>
        <label>Work minutes<input id="p-work" type="number" min="5" max="60" value="${S.pomo.workMin}"></label>
        <label>Break minutes<input id="p-brk" type="number" min="1" max="30" value="${S.pomo.breakMin}"></label>
        <button class="btn ${S.pomo.on ? 'bad' : 'good'}" data-pa="pomo-toggle">${S.pomo.on ? 'Turn the timer off' : 'Turn the timer on'}</button>
      </section>
      <section class="card form"><h3>Study lock</h3>
        <p class="muted">Switch this on for study time. If Hayaat leaves the app, it stops when she comes back until a grown-up enters the PIN. Every time she leaves is counted below.</p>
        <p>Status: <b>${S.lock ? 'On 🔒' : 'Off'}</b> · Times she left during study: <b>${S.leaves || 0}</b></p>
        <button class="btn ${S.lock ? 'bad' : 'good'}" data-pa="lock-toggle">${S.lock ? 'Turn the study lock off' : 'Turn the study lock on'}</button>
        <p class="muted small">A web page cannot fully stop a tablet switching apps. For a real lock, use <b>Guided Access</b> on an iPad (Settings → Accessibility → Guided Access, then triple-click the side or home button), or <b>Screen Pinning</b> on an Android tablet (Settings → Security → Screen pinning).</p>
      </section>
      <section class="card form"><h3>Learning style</h3>
        <p class="muted">Hayaat's current way of learning: <b>${S.style ? esc(S.style) : 'not chosen yet'}</b>.</p>
        <button class="btn" data-pa="style-reset">Reset learning style</button>
      </section>
      <section class="card form"><h3>Backup</h3>
        <p class="muted">Progress lives on this device. Download a copy now and then, or restore one on another device.</p>
        <div class="row">
          <button class="btn" data-pa="export">Download (JSON)</button>
          <label class="btn">Restore<input type="file" id="p-import" accept="application/json" hidden></label>
        </div>
      </section>
      <section class="card form danger"><h3>Reset</h3>
        <p class="muted">Clears all of Hayaat's practice and rewards on this device.</p>
        <button class="btn bad" data-pa="reset">Reset progress</button>
      </section>`;
  }

  /* ---------- Render and events ---------- */
  function render(root, api) {
    const S = api.state();
    const m = metrics(S);
    const tabs = [
      ['overview', 'Overview'],
      ['marking', `Marking${m.pending.length ? ` (${m.pending.length})` : ''}`],
      ['topics', 'Topics'],
      ['history', 'History'],
      ['settings', 'Settings'],
    ];
    const body = {
      overview: () => overview(S, m),
      marking: () => marking(m),
      topics: () => topics(m),
      history: () => history(S),
      settings: () => settings(S),
    }[TAB]();

    root.innerHTML = `<div class="parent">
      <header class="p-top">
        <div><p class="eyebrow">Grown-up dashboard</p><h1>${esc(S.name)}'s progress</h1></div>
        <button class="btn ghost sm" data-pa="home">← Back to learning</button>
      </header>
      <nav class="tabs" role="tablist">${tabs.map(([k, l]) => `<button class="tab${TAB === k ? ' on' : ''}" data-pa="tab" data-tab="${k}" role="tab">${esc(l)}</button>`).join('')}</nav>
      <main>${body}</main>
    </div>`;

    root.onclick = (e) => onClick(e, api);
    root.onchange = (e) => onChange(e, api);
  }

  function onClick(e, api) {
    const el = e.target.closest('[data-pa]');
    if (!el) return;
    const root = e.currentTarget;
    const S = api.state();
    const a = el.dataset.pa;

    if (a === 'home') return api.go('home');
    if (a === 'tab') { TAB = el.dataset.tab; return api.rerender(); }

    if (a === 'mark' || a === 'override') {
      const att = S.attempts.find((x) => x.id === el.dataset.att);
      const it = att && att.items[+el.dataset.idx];
      if (!it) return;
      const card = el.closest('[data-card]');
      const note = card && card.querySelector('[data-note]');
      const v = a === 'override' ? true : el.dataset.v === '1';
      const wasTrue = it.correct === true;
      it.correct = v;
      if (note && note.value.trim()) it.note = note.value.trim().slice(0, 200);
      it.markedAt = Date.now();
      if (v && !wasTrue) S.xp += 10;
      api.save();
      api.toast(v ? 'Marked correct · +10 XP for Hayaat' : 'Marked. Keep practising!');
      if (v) api.confetti();
      return api.rerender();
    }

    if (a === 'save-settings') {
      const name = root.querySelector('#p-name').value.trim().slice(0, 20) || 'Hayaat';
      const goal = Math.min(60, Math.max(3, parseInt(root.querySelector('#p-goal').value, 10) || 10));
      S.name = name;
      S.dailyGoal = goal;
      api.save();
      api.toast('Settings saved');
      return api.rerender();
    }

    if (a === 'save-pin') {
      const input = root.querySelector('#p-pin');
      const pin = input.value.replace(/\D/g, '');
      if (pin.length !== 4) return api.toast('The PIN needs 4 digits');
      S.pin = pin;
      api.save();
      input.value = '';
      return api.toast('New PIN saved');
    }

    if (a === 'lock-toggle') {
      S.lock = !S.lock;
      api.save();
      api.toast(S.lock ? 'Study lock is on' : 'Study lock is off');
      return api.rerender();
    }

    if (a === 'pomo-toggle') {
      const clamp = (v, lo, hi, d) => Math.min(hi, Math.max(lo, parseInt(v, 10) || d));
      S.pomo.workMin = clamp(root.querySelector('#p-work').value, 5, 60, 25);
      S.pomo.breakMin = clamp(root.querySelector('#p-brk').value, 1, 30, 5);
      S.pomo.on = !S.pomo.on;
      S.pomo.endsAt = null; // the timer starts its first work round fresh
      S.pomo.phase = 'work';
      api.save();
      api.toast(S.pomo.on ? 'Pomodoro timer is on' : 'Pomodoro timer is off');
      return api.rerender();
    }

    if (a === 'style-reset') {
      S.style = null;
      api.save();
      api.toast('Learning style reset. Hayaat can find it again.');
      return api.rerender();
    }

    if (a === 'export') {
      const blob = new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = Object.assign(document.createElement('a'), { href: url, download: `hayaatstudy-${HS.todayStr()}.json` });
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      return;
    }

    if (a === 'reset') {
      if (!window.confirm("Reset all of Hayaat's progress on this device? This cannot be undone.")) return;
      api.reset();
      api.toast('Progress reset');
      return api.rerender();
    }
  }

  function onChange(e, api) {
    if (e.target.id !== 'p-import' || !e.target.files || !e.target.files[0]) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const obj = JSON.parse(reader.result);
        if (!Array.isArray(obj.attempts) || typeof obj.xp !== 'number') throw new Error('not a HayaatStudy backup');
        api.replace(obj);
        api.toast('Progress restored');
        api.rerender();
      } catch (err) {
        api.toast('That file does not look like a HayaatStudy backup');
      }
    };
    reader.readAsText(e.target.files[0]);
  }

  window.HSParent = { render };
})();
