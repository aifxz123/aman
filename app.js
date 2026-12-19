/* A MAN · app UI */
(function () {
  'use strict';
  const L = window.L;
  const KEY = 'aman.v1';
  const VERSION = '1.0.0';
  const $ = (s, r) => (r || document).querySelector(s);

  // ───────── icons (24×24 line icons, own drawings) ─────────
  const P = (d, extra) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}${extra || ''}</svg>`;
  const I = {
    dumbbell: P('<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/>'),
    flame: P('<path d="M12 21.5c-3.9 0-6.5-2.7-6.5-6.2 0-3.3 2.2-5.3 3.6-7.2.4 1.8 1.3 3 2.4 3.4-.3-3 .9-5.9 3-8 .5 3.2 4.5 5.4 4.5 11.4 0 3.8-3 6.6-7 6.6z"/><path d="M12 21.5c-1.7 0-2.9-1.2-2.9-2.9 0-1.6 1.2-2.6 2.1-3.7.9 1.7 3.7 2.2 3.7 4 0 1.5-1.2 2.6-2.9 2.6z"/>'),
    moneybag: P('<path d="M9 3.5h6l-1.6 3.3h-2.8z"/><path d="M10.2 6.8C6.4 8.6 4.5 12.3 4.5 15.4c0 3 2.1 5.1 5 5.1h5c2.9 0 5-2.1 5-5.1 0-3.1-1.9-6.8-5.7-8.6"/><path d="M13.6 11.4c-.4-.6-1-.9-1.7-.9-1 0-1.6.7-1.6 1.6 0 2.3.6 3-.9 4.4h4.8M9.6 14h3.2"/>'),
    map: P('<path d="M3 6.5l6-2.5 6 2.5 6-2.5v13.5L15 20l-6-2.5L3 20z"/><path d="M9 4v13.5M15 6.5V20"/>'),
    jaw: P('<path d="M3.5 5v2.8c0 5.6 3.6 11 8.5 12.2 4.9-1.2 8.5-6.6 8.5-12.2V5"/><path d="M3.5 7.8c1.8.4 2.8 1.6 3.4 3.4M20.5 7.8c-1.8.4-2.8 1.6-3.4 3.4"/><path d="M9 14.2c1.9.9 4.1.9 6 0"/>'),
    tower: P('<path d="M8.5 21V10.5h7V21M7 21h10"/><path d="M9.5 10.5V8l2.5-5 2.5 5v2.5"/><circle cx="12" cy="14.3" r="2"/><path d="M12 13.4v1l.7.5M10.5 18.3h3"/>'),
    archive: P('<path d="M3.5 4.5h17v4h-17z"/><path d="M5 8.5v11h14v-11M10 12.5h4"/>'),
    calendar: P('<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>'),
    journal: P('<path d="M4 20h4.2L19.6 8.6a2 2 0 0 0 0-2.8l-1.4-1.4a2 2 0 0 0-2.8 0L4 15.8z"/><path d="M14 5.8l4.2 4.2"/>'),
    export: P('<path d="M12 3.5v11.5M7.8 7.7L12 3.5l4.2 4.2"/><path d="M5 12v7.5h14V12"/>'),
    themes: P('<rect x="4" y="4" width="6.5" height="6.5" rx="1.2"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.2"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.2"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.2"/>'),
    check: P('<path d="M5.5 12.5l4 4 9-9"/>'),
    ring: P('<circle cx="12" cy="12" r="5"/>'),
    plus: P('<path d="M12 5v14M5 12h14"/>'),
    hash: P('<path d="M9.5 4l-2 16M16.5 4l-2 16M5 9h15M4 15h15"/>'),
    moon: P('<path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z"/>'),
    text: P('<path d="M5 6.5h14M5 11h14M5 15.5h9"/>'),
    listi: P('<path d="M9 6.5h11M9 12h11M9 17.5h11"/><circle cx="4.8" cy="6.5" r="1"/><circle cx="4.8" cy="12" r="1"/><circle cx="4.8" cy="17.5" r="1"/>'),
    pound: P('<path d="M16.5 7.5c-.6-1.8-2-2.8-3.8-2.8-2.4 0-3.9 1.7-3.9 4 0 3.3 1.2 4.8-1.3 7.8V19h10M6.5 12.5h7"/>'),
    flag: P('<path d="M5.5 21V4.5M5.5 4.5h11.5l-2.5 4 2.5 4H5.5"/>'),
    spark: P('<path d="M12 3.5l2.2 6.3 6.3 2.2-6.3 2.2L12 20.5l-2.2-6.3L3.5 12l6.3-2.2z"/>'),
    chain: P('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'),
    people: P('<circle cx="9" cy="8" r="3.2"/><path d="M3 20c.6-3.5 3-5.5 6-5.5s5.4 2 6 5.5"/><path d="M15.5 4.9a3.2 3.2 0 0 1 0 6.2M17.5 14.8c1.9.7 3.1 2.5 3.5 5.2"/>'),
    yesno: P('<path d="M9.2 9a2.9 2.9 0 1 1 3.9 2.7c-.7.3-1.1.9-1.1 1.6v.9"/><circle cx="12" cy="17.6" r=".6" fill="currentColor"/>'),
    x: P('<path d="M6 6l12 12M18 6L6 18"/>'),
    left: P('<path d="M14.5 5.5L8 12l6.5 6.5"/>'),
    right: P('<path d="M9.5 5.5L16 12l-6.5 6.5"/>'),
    trash: P('<path d="M5 7h14M10 7V4.5h4V7M7 7l1 13h8l1-13"/>'),
    copy: P('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8"/>'),
    star: P('<path d="M12 3.8l2.5 5.2 5.7.8-4.1 4 1 5.6-5.1-2.7-5.1 2.7 1-5.6-4.1-4 5.7-.8z"/>'),
    gem: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1l7 7-7 7-7-7z" fill="#F7C548" stroke="#1a1406" stroke-width="1.2"/></svg>',
  };
  const TYPE_ICON = { tick: 'ring', session: 'plus', number: 'hash', sleep: 'moon', oneliner: 'text', yesno: 'yesno', list: 'listi', money: 'pound', milestone: 'flag', derived: 'spark', consistency: 'chain', counter: 'people' };

  // ───────── state ─────────
  function load() {
    try { const raw = localStorage.getItem(KEY); if (raw) return migrate(JSON.parse(raw)); } catch (e) { /* fall through */ }
    return L.freshState(window.DEFAULT_PLAN);
  }
  function migrate(s) {
    const f = L.freshState(window.DEFAULT_PLAN);
    for (const k of Object.keys(f)) if (s[k] === undefined) s[k] = f[k];
    s.settings = Object.assign({ sound: true }, s.settings); s.ui = Object.assign({ screen: 'theme', theme: 'fit' }, s.ui);
    return s;
  }
  let S = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('Couldn’t save. Phone storage may be full.'); } }
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

  const T = () => L.today();
  const CW = () => L.weekStart(T());
  const V = { ws: CW(), sel: null, sheet: null, calDay: null, jFilter: null, jTheme: null, exWs: null, planCheck: null, restore: null, ltOpen: {} };

  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const themeOf = (id) => L.themeById(S, id);
  const nowTime = () => { const d = new Date(); return `${L.pad(d.getHours())}:${L.pad(d.getMinutes())}`; };
  const uid = () => Math.random().toString(36).slice(2, 10);

  // ───────── sound + haptics ─────────
  let AC = null;
  function ac() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { AC = null; } } if (AC && AC.state === 'suspended') AC.resume(); return AC; }
  function tone(f0, f1, start, dur, type, vol, ctx) {
    const o = ctx.createOscillator(); const g = ctx.createGain(); const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = 3200; o.type = type; o.frequency.setValueAtTime(f0, start);
    if (f1) o.frequency.exponentialRampToValueAtTime(f1, start + dur);
    g.gain.setValueAtTime(0.0001, start); g.gain.exponentialRampToValueAtTime(vol, start + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    o.connect(lp); lp.connect(g); g.connect(ctx.destination); o.start(start); o.stop(start + dur + 0.02);
  }
  function sfx(kind) {
    if (!S.settings.sound) return; const ctx = ac(); if (!ctx) return; const t = ctx.currentTime + 0.005;
    if (kind === 'tick') { tone(1180, null, t, 0.06, 'square', 0.05, ctx); tone(1760, null, t + 0.055, 0.11, 'triangle', 0.09, ctx); tone(3520, null, t + 0.055, 0.05, 'sine', 0.02, ctx); }
    else if (kind === 'untick') { tone(880, 520, t, 0.1, 'triangle', 0.06, ctx); }
    else if (kind === 'nav') { tone(740, null, t, 0.035, 'triangle', 0.035, ctx); }
    else if (kind === 'banner') {
      tone(150, 48, t, 0.75, 'sine', 0.22, ctx);
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, null, t + 0.12 + i * 0.03, 0.9, 'triangle', 0.045, ctx));
    }
  }
  const hapt = document.createElement('label'); hapt.className = 'hapt'; hapt.innerHTML = '<input type="checkbox" switch>'; hapt.setAttribute('aria-hidden', 'true');
  document.body.appendChild(hapt);
  function buzz() { try { if (navigator.vibrate) navigator.vibrate(12); else hapt.click(); } catch (e) { /* no haptics */ } }

  // ───────── toast + banners ─────────
  let toastT;
  function toast(msg) { const el = $('#toast'); el.textContent = msg; el.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), 1800); }
  const bq = []; let bBusy = false;
  function banner(title, sub) { bq.push({ title, sub }); if (!bBusy) nextBanner(); }
  function nextBanner() {
    const b = bq.shift(); if (!b) { bBusy = false; return; } bBusy = true;
    const el = $('#banner'); el.querySelector('.bt').textContent = b.title; el.querySelector('.bs').textContent = b.sub || '';
    el.className = ''; void el.offsetWidth; el.classList.add('show'); sfx('banner'); buzz();
    const done = () => { el.classList.add('out'); setTimeout(() => { el.className = ''; nextBanner(); }, 420); el.onclick = null; clearTimeout(el._t); };
    el._t = setTimeout(done, 2600); el.onclick = done;
  }

  function weekHits(ws) { let h = 0, t = 0; S.plan.items.filter((i) => i.section === 'week' && L.activeIn(i, ws) && i.target != null).forEach((i) => { t++; if (L.weekStat(S, i, ws).hit) h++; }); return [h, t]; }
  function checkBanners() {
    const cw = CW();
    S.plan.themes.forEach((t) => {
      const k = `tf:${cw}:${t.id}`;
      if (!S.seen[k] && L.themeFinished(S, t.id, cw)) { S.seen[k] = 1; banner(`${t.name} finished`, `+${L.P.theme} points · week of ${L.fmtShort(cw)}`); }
    });
    const bk = `boss:${cw}`;
    if (!S.seen[bk] && L.bossDone(S, cw)) { S.seen[bk] = 1; const it = L.itemById(S, S.bossHistory[cw]); banner('Boss beaten', `${it ? it.name : ''} · +${L.P.boss}`); }
  }
  function checkRollover() {
    const cw = CW();
    if (S.lastWs && S.lastWs < cw) {
      const [h, t] = weekHits(S.lastWs); const pts = L.weekPoints(S, S.lastWs).total;
      S.lastWs = cw; V.ws = cw; save();
      setTimeout(() => banner('Week complete', `${h} / ${t} targets · +${pts} points`), 450);
    } else if (!S.lastWs) { S.lastWs = cw; save(); }
  }

  // ───────── logging ─────────
  function afterLog(good) { save(); if (good) { sfx('tick'); buzz(); } else sfx('untick'); checkBanners(); save(); render(); if (V.sheet) renderSheet(); }
  function toggleTick(id, d) {
    const o = S.logs[id] = S.logs[id] || {};
    if (o[d]) { delete o[d]; afterLog(false); } else { o[d] = 1; afterLog(true); }
  }
  function addSession(id, d, delta) {
    const o = S.logs[id] = S.logs[id] || {}; const v = Math.max(0, (o[d] || 0) + delta);
    if (v) o[d] = v; else delete o[d]; afterLog(delta > 0);
  }
  function setNumber(id, d, v) {
    const o = S.logs[id] = S.logs[id] || {}; v = Math.max(0, Math.round(v * 100) / 100);
    const before = o[d] || 0; if (v) o[d] = v; else delete o[d]; afterLog(v > before);
  }
  function addEntry(id, e) { (S.entries[id] = S.entries[id] || []).push(Object.assign({ id: uid(), t: nowTime() }, e)); afterLog(true); }
  function delEntry(id, eid) { S.entries[id] = (S.entries[id] || []).filter((e) => e.id !== eid); afterLog(false); }

  // ───────── render: frame ─────────
  function render() {
    if (!S.plan.themes.length) return renderSetup();
    if (!themeOf(S.ui.theme)) S.ui.theme = S.plan.themes[0].id;
    $('#bbar').hidden = false;
    const scr = S.ui.screen; const isTheme = scr === 'theme' || scr === 'backlog';
    const cw = CW();
    // header
    let title = 'A MAN';
    if (scr === 'theme') title = themeOf(S.ui.theme).name; else if (scr === 'backlog') title = 'Backlog';
    else if (scr === 'calendar') title = V.calDay ? L.fmtDay(V.calDay) : 'Calendar'; else if (scr === 'journal') title = 'Journal'; else if (scr === 'export') title = 'Export';
    const showWeek = scr === 'theme' || (scr === 'calendar' && !V.calDay);
    const dayNav = scr === 'calendar' && V.calDay;
    $('#hdr').innerHTML = `<div class="titles"><h1>${esc(title)}</h1>${showWeek ? `<div class="weeknav"><button data-a="wk" data-v="-1" aria-label="Previous week">${I.left}</button><span class="wk tnum">${esc(L.fmtWeek(V.ws))}</span><button data-a="wk" data-v="1" aria-label="Next week" ${V.ws >= cw ? 'disabled' : ''}>${I.right}</button>${V.ws !== cw ? '<button class="now" data-a="wk" data-v="0">This week</button>' : ''}</div>` : dayNav ? `<div class="weeknav"><button data-a="calback" aria-label="Back to week">${I.left}</button><span class="wk">Back to week</span></div>` : scr === 'backlog' ? '<div class="weeknav">Parked for later, with revisit dates</div>' : scr === 'journal' ? '<div class="weeknav">Notes for your Saturday review</div>' : scr === 'export' ? '<div class="weeknav">Review, plan updates, backup</div>' : ''}</div><div class="points tnum" aria-label="Points">${I.gem}${L.totalPoints(S).toLocaleString('en-GB')}</div>`;
    // rail
    const rail = $('#rail'); rail.hidden = !isTheme; $('#body').classList.toggle('full', !isTheme);
    if (isTheme) {
      rail.innerHTML = S.plan.themes.map((t) => `<button class="rbtn ${scr === 'theme' && S.ui.theme === t.id ? 'on' : ''}" data-a="theme" data-v="${t.id}" aria-label="${esc(t.name)}">${I[t.icon] || I.star}${L.themeDailyPending(S, t.id) ? '<span class="bar"></span>' : ''}${L.themeAttention(S, t.id) ? '<span class="dia"></span>' : ''}</button>`).join('')
        + `<div class="spacer"></div><button class="rbtn small ${scr === 'backlog' ? 'on' : ''}" data-a="backlog" aria-label="Backlog">${I.archive}${L.backlogDue(S).length ? '<span class="dia"></span>' : ''}</button>`;
    }
    // backdrop pan
    const pans = { fit: [0, 0], sex: [-5, 3], biz: [4, -4], lore: [-6, -5], look: [5, 4], ldn: [-2, 6] };
    const p = scr === 'theme' ? pans[S.ui.theme] || [0, 0] : scr === 'calendar' ? [3, 2] : scr === 'journal' ? [-3, -2] : scr === 'export' ? [2, -6] : [0, -3];
    $('#backdrop').style.transform = `translate(${p[0]}%, ${p[1]}%)`;
    // bottom bar
    const exportDot = !S.lastBackup || S.lastBackup < cw;
    const bb = [['themes', 'Themes', isTheme], ['calendar', 'Calendar', scr === 'calendar'], ['journal', 'Journal', scr === 'journal'], ['export', 'Export', scr === 'export']];
    $('#bbar').innerHTML = bb.map(([k, lbl, on]) => `<button class="bb ${on ? 'on' : ''}" data-a="nav" data-v="${k}" aria-label="${lbl}">${I[k]}<span>${lbl}</span>${k === 'export' && exportDot ? '<span class="dot"></span>' : ''}</button>`).join('');
    // panel
    const panel = $('#panel');
    panel.innerHTML = scr === 'theme' ? themePanel() : scr === 'backlog' ? backlogPanel() : scr === 'calendar' ? calendarPanel() : scr === 'journal' ? journalPanel() : exportPanel();
    if (scr === 'calendar' && V.calDay && !V._scrolled) { const nl = $('.nowline') || $('.hour[data-h="8"]'); if (nl) panel.scrollTop = Math.max(0, nl.offsetTop - 120); V._scrolled = true; }
  }

  // ───────── first run: private setup ─────────
  function renderSetup() {
    $('#hdr').innerHTML = `<div class="titles"><h1>Welcome</h1><div class="weeknav">Load your private plan to start</div></div>`;
    $('#rail').hidden = true; $('#body').classList.add('full'); $('#bbar').hidden = true;
    let h = `<div class="card" style="margin-top:8px"><p>Your goals aren\u2019t stored in this app\u2019s public code. Open the setup file Claude gave you, copy all of it, paste it below and tap Check.</p><textarea id="plantext" class="field" style="min-height:160px" placeholder="Paste your setup block here">${esc(V.planText || '')}</textarea>`;
    if (V.planCheck && V.planCheck.error) h += `<div class="err">${esc(V.planCheck.error)}</div>`;
    if (V.planCheck && V.planCheck.summary) h += `<ul class="summary">${V.planCheck.summary.map((x) => `<li>${esc(x)}</li>`).join('')}</ul><div class="btnrow"><button class="bigbtn ghost" data-a="plancancel">Cancel</button><button class="bigbtn gold" data-a="planapply">Load plan</button></div>`;
    else h += '<button class="bigbtn gold" data-a="plancheck">Check</button>';
    h += `</div><div class="card" style="margin-top:12px"><p>Restoring from a backup instead?</p><label class="bigbtn ghost" style="cursor:pointer">Restore from file<input id="restore" type="file" accept=".json,application/json" hidden></label>${V.restore ? `<div class="btnrow"><button class="bigbtn ghost" data-a="restorecancel">Cancel</button><button class="bigbtn gold" data-a="restoreok">Restore</button></div>` : ''}</div>`;
    $('#panel').innerHTML = h;
  }

  // ───────── theme panel ─────────
  function badge(it, st, mid) {
    const isBoss = S.bossHistory[V.ws] === it.id;
    const hit = mid ? st.done : st.hit;
    const cls = hit ? 'hit' : isBoss ? 'gold' : mid ? 'mid' : '';
    return `<span class="badge ${cls}">${hit ? I.check : I[TYPE_ICON[it.type]]}</span>`;
  }
  function rowWeek(it) {
    const st = L.weekStat(S, it, V.ws); const att = V.ws === CW() ? L.attention(S, it) : null; const isBoss = S.bossHistory[V.ws] === it.id;
    let prog = esc(st.text); let cls = st.hit ? 'hit' : '';
    if (it.type === 'oneliner' || it.type === 'money' || it.type === 'yesno') { if (!st.val && !st.hit) cls = 'muted'; }
    if (it.target == null && st.val === 0) cls = 'muted';
    let sub = '';
    if (it.type === 'sleep' && st.val) sub = `<small>7h+ ${st.seven}</small>`;
    if (it.stretch && st.hit) sub = `<small>${st.stretchHit ? 'stretch hit' : 'stretch ' + it.stretch}</small>`;
    const shared = it.themes.length > 1 ? `<small>Also counts for ${esc(it.themes.filter((x) => x !== S.ui.theme).map((x) => themeOf(x).name).join(', '))}</small>` : '';
    const quick = ['tick', 'session'].includes(it.type) && V.ws === CW();
    const todayOn = quick && L.isLogged(L.dayVal(S, it, T()));
    const b = badge(it, st, false).replace('class="badge', `class="badge${todayOn ? ' today' : ''}`);
    return `<div class="row ${V.sel === it.id ? 'sel' : ''} ${it.type === 'milestone' && st.hit ? 'done' : ''} ${isBoss ? 'boss' : ''}" data-a="row" data-v="${it.id}">
      ${quick ? `<button class="quick" data-a="q" data-v="${it.id}" aria-label="${it.type === 'tick' ? 'Tick today' : 'Log a session today'}">${b}</button>` : b}
      <div class="name">${isBoss ? '<span class="tag">BOSS</span>' : ''}${esc(it.name)}${att ? `<small style="color:var(--gold)">${esc(att)}</small>` : shared}</div>
      <div class="prog tnum ${cls}">${prog}${sub}</div>${att ? '<span class="dia"></span>' : ''}</div>`;
  }
  function rowMid(it) {
    const st = L.midStat(S, it); const att = L.attention(S, it); const isBoss = S.bossHistory[V.ws] === it.id;
    const cls = st.done ? 'hit' : att ? 'warn' : 'muted';
    return `<div class="row ${V.sel === it.id ? 'sel' : ''} ${st.done && it.type === 'milestone' ? 'done' : ''} ${isBoss ? 'boss' : ''}" data-a="row" data-v="${it.id}">
      ${badge(it, st, true)}
      <div class="name">${isBoss ? '<span class="tag">BOSS</span>' : ''}${esc(it.name)}${att ? `<small style="color:var(--gold)">${esc(att)}</small>` : ''}</div>
      <div class="prog tnum ${cls}">${esc(st.text)}</div>${att ? '<span class="dia"></span>' : ''}</div>`;
  }
  function themePanel() {
    const t = S.ui.theme; const week = L.itemsFor(S, t, 'week', V.ws); const mid = L.itemsFor(S, t, 'mid', V.ws);
    const st = week.filter((i) => i.target != null).map((i) => L.weekStat(S, i, V.ws));
    let h = '';
    if (!isStandalone() && !S.seen.installHint) h += `<div class="countdown" style="border-color:var(--pink);background:linear-gradient(90deg,rgba(242,85,155,.22),rgba(242,85,155,0))"><span style="flex:1;font-size:14px;letter-spacing:.04em;text-transform:none;font-family:var(--body);font-weight:500">Install: tap <b style="font-size:14px;color:#fff">Share</b>, then <b style="font-size:14px;color:#fff">Add to Home Screen</b>.</span><button data-a="hidehint" aria-label="Dismiss">${I.x}</button></div>`;
    if (t === 'lore') { const star = S.events.filter((e) => e.theme === 'lore' && e.start >= T()).sort((a, b) => a.start.localeCompare(b.start))[0]; if (star) h += `<div class="countdown"><span style="flex:1">${esc(star.title)}</span><b class="tnum">${L.diffDays(star.start, T())}</b> days</div>`; }
    h += `<div class="sec">This week<span class="count tnum">${st.filter((s) => s.hit).length}/${st.length} hit</span></div><div class="list">${week.map(rowWeek).join('')}</div>`;
    if (V.ws === CW()) h += '<div class="hint">Tap a circle to tick today. Tap a row to log, backfill or add a note.</div>';
    h += `<div class="sec">Next 1–3 months<span class="count tnum">${mid.filter((i) => L.midStat(S, i).done).length}/${mid.length}</span></div><div class="list">${mid.map(rowMid).join('') || '<div class="empty">Nothing set yet.</div>'}</div>`;
    const lt = S.plan.longTerm[t] || []; const open = V.ltOpen[t];
    h += `<div class="sec toggle" data-a="lt">${open ? '▾' : '▸'} Long term · 2029</div>${open ? `<div class="list lt"><ul>${lt.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}`;
    return h;
  }

  // ───────── backlog ─────────
  function backlogPanel() {
    const ws = CW(); const we = L.addDays(ws, 6);
    const rows = (g) => S.plan.backlog.filter((b) => b.group === g).sort((a, b) => a.revisit.localeCompare(b.revisit)).map((b) => {
      const due = b.revisit >= ws && b.revisit <= we; const past = b.revisit < ws;
      return `<div class="row"><span class="badge mid">${I.archive}</span><div class="name">${esc(b.name)}<small>${esc(b.theme)} · ${esc(b.why)}</small></div><div class="prog tnum ${due ? 'warn' : past ? '' : 'muted'}">${esc(L.fmtShort(b.revisit))}<small>${due ? 'this week' : past ? 'passed' : ''}</small></div>${due ? '<span class="dia"></span>' : ''}</div>`;
    }).join('');
    return `<div class="sec">Parked</div><div class="list">${rows('parked') || '<div class="empty">Nothing parked.</div>'}</div><div class="sec">To confirm</div><div class="list">${rows('confirm') || '<div class="empty">Nothing waiting.</div>'}</div><div class="hint">Claude raises anything due at the Saturday review. Changes arrive through a plan update.</div>`;
  }

  // ───────── calendar ─────────
  function evLine(e, light) {
    const th = e.theme ? themeOf(e.theme) : null;
    const col = e.gold ? 'var(--gold)' : th ? th.color : e.muted ? 'var(--dim)' : '#fff';
    return `<div class="ev ${e.muted ? 'muted' : ''}">${e.kind === 'deadline' && e.gold ? '<span class="dia"></span>' : `<span class="dot" style="background:${col}"></span>`}<span class="t tnum">${e.allDay ? 'All day' : esc(e.startTime || '')}</span><span class="ti">${esc(e.title)}</span></div>`;
  }
  function calendarPanel() {
    if (V.calDay) return dayView(V.calDay);
    const days = L.weekDays(V.ws); const t = T();
    return `<div class="sec">Week<span class="count"><button class="fab" data-a="evnew" data-v="${V.ws === CW() ? t : V.ws}" aria-label="Add event">${I.plus}</button></span></div><div class="list">${days.map((d) => {
      const evs = L.eventsOn(S, d);
      return `<div class="cal-day ${d === t ? 'today' : ''}" data-a="calday" data-v="${d}"><div class="dl"><div class="w">${L.DOW[L.dow(d)]}</div><div class="n tnum">${L.parse(d).getDate()}</div></div><div class="evs">${evs.length ? evs.slice(0, 5).map((e) => evLine(e)).join('') + (evs.length > 5 ? `<div class="ev muted"><span class="ti">+${evs.length - 5} more</span></div>` : '') : '<div class="none">Free</div>'}</div></div>`;
    }).join('')}</div><div class="hint">Tap a day for the hour-by-hour view. Deadlines, backlog dates and the Saturday review appear automatically.</div>`;
  }
  function dayView(d) {
    const evs = L.eventsOn(S, d); const all = evs.filter((e) => e.allDay || e.multi); const timed = evs.filter((e) => !e.allDay && !e.multi);
    const H0 = 6, H1 = 24, HH = 52;
    const toY = (tm) => { const [h, m] = (tm || '00:00').split(':').map(Number); return ((h + m / 60) - H0) * HH; };
    let hours = ''; for (let h = H0; h < H1; h++) hours += `<div class="hour" data-h="${h}"><span>${L.pad(h)}:00</span></div>`;
    const blocks = timed.map((e) => {
      const top = Math.max(0, toY(e.startTime)); const end = e.endTime && e.endTime > e.startTime ? toY(e.endTime) : top + HH; const th = e.theme ? themeOf(e.theme) : null; const col = e.gold ? '#F7C548' : th ? th.color : '#F2559B';
      return `<div class="blk" style="top:${top}px;height:${Math.max(26, end - top - 2)}px;border-left-color:${col};background:${col}33" data-a="${e.kind === 'event' ? 'evopen' : 'noop'}" data-v="${e.id}">${esc(e.title)}<small>${esc(e.startTime || '')}${e.endTime ? '–' + esc(e.endTime) : ''}${e.location ? ' · ' + esc(e.location) : ''}</small></div>`;
    }).join('');
    const now = new Date(); const isToday = d === T(); const ny = isToday ? toY(nowTime()) : -1;
    return `<div style="display:flex;align-items:center;justify-content:space-between;margin:0 0 6px"><button class="backlink" data-a="calback">${I.left}Week</button><div style="display:flex;gap:8px"><button class="fab" style="background:rgba(255,255,255,.1);color:#fff" data-a="dayshift" data-v="-1" aria-label="Previous day">${I.left}</button><button class="fab" style="background:rgba(255,255,255,.1);color:#fff" data-a="dayshift" data-v="1" aria-label="Next day">${I.right}</button><button class="fab" data-a="evnew" data-v="${d}" aria-label="Add event">${I.plus}</button></div></div>
      <div class="list dayview">${all.length ? `<div class="allday">${all.map((e) => `<div data-a="${e.kind === 'event' ? 'evopen' : 'noop'}" data-v="${e.id}">${evLine(e)}</div>`).join('')}</div>` : ''}<div class="hours">${hours}${blocks}${ny >= 0 && now.getHours() >= H0 ? `<div class="nowline" style="top:${ny}px"></div>` : ''}</div></div>`;
  }

  // ───────── journal ─────────
  function journalPanel() {
    const f = V.jFilter;
    const js = S.journal.filter((j) => !f || j.theme === f).sort((a, b) => b.ts.localeCompare(a.ts));
    const groups = {}; js.forEach((j) => { const w = L.weekStart(j.ts.slice(0, 10)); (groups[w] = groups[w] || []).push(j); });
    const pick = S.plan.themes.map((t) => `<button class="tp ${V.jTheme === t.id ? 'on' : ''}" data-a="jtag" data-v="${t.id}" aria-label="${esc(t.name)}">${I[t.icon]}</button>`).join('');
    let h = `<div class="sec" style="margin-left:0">New entry</div><div class="compose"><textarea id="jtext" class="field" placeholder="What happened, how it felt, what got in the way… Tap the mic on the keyboard to dictate.">${esc(V.jDraft || '')}</textarea><div class="themepick">${pick}</div><button class="bigbtn" data-a="jsave">${I.check}Save entry</button></div>`;
    h += `<div class="sec" style="margin-left:0">Entries<span class="count tnum">${js.length}</span></div><div class="themepick" style="margin-bottom:8px"><button class="tp all ${!f ? 'on' : ''}" data-a="jfilter" data-v="">ALL</button>${S.plan.themes.map((t) => `<button class="tp ${f === t.id ? 'on' : ''}" data-a="jfilter" data-v="${t.id}" aria-label="Show ${esc(t.name)}">${I[t.icon]}</button>`).join('')}</div>`;
    const ws = Object.keys(groups).sort().reverse();
    if (!ws.length) h += '<div class="list"><div class="empty">No entries yet. Write a line whenever something happens this week, so the Saturday review is half-done by Friday.</div></div>';
    ws.forEach((w) => {
      h += `<div class="lbl" style="margin:14px 0 6px">Week of ${esc(L.fmtShort(w))}${w === CW() ? ' · this week' : ''}</div><div class="list">${groups[w].map((j) => { const th = j.theme ? themeOf(j.theme) : null; return `<div class="jentry" data-a="jopen" data-v="${j.id}"><div class="meta">${esc(L.fmtDay(j.ts.slice(0, 10)))} · ${esc(j.ts.slice(11, 16))}${th ? ` · <span style="color:${th.color};display:inline-flex">${I[th.icon]}</span> ${esc(th.name)}` : ''}</div><div class="txt">${esc(j.text)}</div></div>`; }).join('')}</div>`;
    });
    return h;
  }

  // ───────── export ─────────
  function defaultExportWs() { const d = L.dow(T()); return d === 6 || d === 0 ? L.addDays(CW(), -7) : CW(); }
  function exportPanel() {
    if (!V.exWs) V.exWs = defaultExportWs();
    const txt = L.exportText(S, V.exWs, `${L.fmtDay(T())} ${nowTime()}`);
    let h = `<div class="sec" style="margin-left:0">Saturday review</div><div class="card"><div class="weeknav" style="margin:0"><button data-a="exwk" data-v="-1" aria-label="Previous week">${I.left}</button><span class="wk tnum">${esc(L.fmtWeek(V.exWs))}</span><button data-a="exwk" data-v="1" ${V.exWs >= CW() ? 'disabled' : ''} aria-label="Next week">${I.right}</button></div><button class="bigbtn gold" data-a="copy">${I.copy}Copy for Saturday review</button><p>Paste it into the weekly review chat with Claude.</p><pre class="preview" id="pv">${esc(txt)}</pre></div>`;
    h += `<div class="sec" style="margin-left:0">Update plan</div><div class="card"><p>After the review, Claude gives you a block starting with ${L.MARKER}. Paste it here.</p><textarea id="plantext" class="field" placeholder="Paste the plan update here">${esc(V.planText || '')}</textarea>`;
    if (V.planCheck && V.planCheck.error) h += `<div class="err">${esc(V.planCheck.error)}</div>`;
    if (V.planCheck && V.planCheck.summary) h += `<ul class="summary">${V.planCheck.summary.map((s) => `<li>${esc(s)}</li>`).join('')}</ul><div class="btnrow"><button class="bigbtn ghost" data-a="plancancel">Cancel</button><button class="bigbtn gold" data-a="planapply">Apply</button></div>`;
    else h += '<button class="bigbtn ghost" data-a="plancheck">Check update</button>';
    h += '</div>';
    h += `<div class="sec" style="margin-left:0">Backup</div><div class="card"><p>Your data lives only on this phone. Save a backup to Files or iCloud Drive each week. ${S.lastBackup ? `Last backup: ${esc(L.fmtDay(S.lastBackup))}.` : 'No backup yet.'}</p><button class="bigbtn" data-a="backup">${I.export}Back up now</button><label class="bigbtn ghost" style="cursor:pointer">Restore from file<input id="restore" type="file" accept=".json,application/json" hidden></label>`;
    if (V.restore) h += `<div class="err" style="color:var(--gold)">Restore backup from ${esc(V.restore.when)}? This replaces everything on this phone.</div><div class="btnrow"><button class="bigbtn ghost" data-a="restorecancel">Cancel</button><button class="bigbtn gold" data-a="restoreok">Restore</button></div>`;
    h += '</div>';
    h += `<div class="sec" style="margin-left:0">Settings</div><div class="card"><div class="toggle-row"><span>Sounds</span><button class="sw ${S.settings.sound ? 'on' : ''}" data-a="sound" aria-label="Sounds"></button></div>${isStandalone() ? '' : '<p>To install: open this page in Safari, tap Share, then Add to Home Screen.</p>'}<p>A MAN v${VERSION} · points total ${L.totalPoints(S).toLocaleString('en-GB')}</p></div>`;
    return h;
  }
  const isStandalone = () => window.navigator.standalone === true || window.matchMedia('(display-mode: standalone)').matches;

  // ───────── sheet ─────────
  function openSheet(s) { V.sheet = s; renderSheet(); $('#scrim').classList.add('show'); $('#sheet').classList.add('show'); }
  function closeSheet() { V.sheet = null; V.sel = null; $('#scrim').classList.remove('show'); $('#sheet').classList.remove('show'); render(); }
  function renderSheet() {
    const s = V.sheet; if (!s) return; let head = '', body = '';
    if (s.kind === 'item') [head, body] = itemSheet(s);
    else if (s.kind === 'event') [head, body] = eventSheet(s);
    else if (s.kind === 'journal') [head, body] = journalSheet(s);
    $('#sheet').innerHTML = `<div class="sh-head"><div class="sh-grip"></div>${head}<button class="sh-x" data-a="close" aria-label="Close">${I.x}</button></div><div class="sh-body">${body}</div>`;
  }
  function daysRow(it, sel, mode) {
    const t = T();
    return `<div class="days">${L.weekDays(V.ws).map((d) => {
      const v = it.type === 'sleep' ? (S.logs[it.id] || {})[d] : L.dayVal(S, it, d);
      const on = L.isLogged(v);
      let c = '';
      if (it.type === 'tick' || it.type === 'derived') c = on ? I.check : '';
      else if (it.type === 'session') c = on ? String(v) : '';
      else if (it.type === 'number') c = on ? String(v) : '';
      else if (it.type === 'sleep') { const h = L.sleepHours(v); c = h != null ? String(Math.round(h * 10) / 10) : on ? '✓' : ''; }
      const good = it.type === 'sleep' ? (L.sleepHours(v) || 0) >= 7 : on && !it.inverse;
      return `<button class="day ${on ? 'on' : ''} ${good ? 'good' : ''} ${d === sel ? 'sel' : ''} ${d === t ? 'today' : ''} ${d > t ? 'future' : ''}" data-a="${mode}" data-v="${d}"><span>${L.DOW[L.dow(d)].slice(0, 2)}</span><span class="c tnum">${c}</span></button>`;
    }).join('')}</div>`;
  }
  function histBars(it) {
    let out = ''; let mx = it.target || 1; const ws0 = L.addDays(V.ws, -49); const vals = [];
    for (let i = 0; i < 8; i++) { const w = L.addDays(ws0, i * 7); const st = L.weekStat(S, it, w); vals.push([w, st]); mx = Math.max(mx, st.val); }
    vals.forEach(([w, st]) => { out += `<div class="b ${st.hit ? 'hit' : ''} ${w === V.ws ? 'cur' : ''}"><i style="height:${Math.round((st.val / mx) * 46) + 2}px"></i>${L.parse(w).getDate()}/${L.parse(w).getMonth() + 1}</div>`; });
    return `<div><div class="lbl">Last 8 weeks${it.target != null ? ` · target ${it.target}${it.unit ? ' ' + it.unit : ''}` : ''}</div><div class="hist tnum">${out}</div></div>`;
  }
  function noteBox(it, d) {
    const n = (S.notes[it.id] || {})[d] || '';
    return `<div><div class="lbl">Note · ${esc(L.fmtDay(d))}</div><textarea class="field" id="note" data-item="${it.id}" data-day="${d}" placeholder="Anything worth telling Claude on Saturday">${esc(n)}</textarea></div>`;
  }
  function entryList(es, it, opts) {
    if (!es.length) return `<div class="entries"><div class="entry"><div class="what" style="color:var(--muted)">${opts && opts.empty || 'Nothing logged this week.'}</div></div></div>`;
    return `<div class="entries">${es.map((e) => `<div class="entry"><div class="when">${L.DOW[L.dow(e.d)]}</div><div class="what">${opts && opts.render ? opts.render(e) : esc(e.text || e.name)}</div><button class="del" data-a="edel" data-v="${e.id}" aria-label="Delete">${I.trash}</button></div>`).join('')}</div>`;
  }
  function itemSheet(s) {
    const it = L.itemById(S, s.id); const t = T(); const days = L.weekDays(V.ws);
    if (!s.day) s.day = days.includes(t) ? t : days[6];
    const d = s.day; const themes = it.themes.map((x) => themeOf(x).name).join(' + ');
    const isBoss = S.bossHistory[V.ws] === it.id; const att = L.attention(S, it);
    const head = `<div class="sh-kicker">${esc(themes)}${isBoss ? ' · Boss of the week' : ''}</div><div class="sh-title">${esc(it.name)}</div>${it.why ? `<div class="sh-why">${esc(it.why)}</div>` : ''}${att ? `<div class="sh-why" style="color:var(--gold)">◆ ${esc(att)}</div>` : ''}`;
    const inWeek = days.includes(t); let b = '';
    const st = it.section === 'week' ? L.weekStat(S, it, V.ws) : null;
    const weekLbl = `<div class="lbl">${V.ws === CW() ? 'This week' : 'Week of ' + esc(L.fmtShort(V.ws))}${st ? ` · ${esc(st.text)}` : ''}</div>`;
    switch (it.type) {
      case 'tick': {
        const on = !!(S.logs[it.id] || {})[t];
        b += `<div>${weekLbl}${daysRow(it, null, 'tday')}</div>`;
        if (inWeek) b += `<button class="bigbtn ${on ? 'done' : ''}" data-a="tday" data-v="${t}">${on ? I.check + (it.inverse ? 'Marked as a day alone' : 'Done today') : it.inverse ? 'Mark today as a day alone' : 'Tick today'}</button>`;
        b += '<div class="hint" style="padding:0">Tap any day above to backfill or undo it.</div>';
        b += noteBox(it, d); if (it.target != null) b += histBars(it); break;
      }
      case 'derived': {
        b += `<div>${weekLbl}${daysRow(it, null, 'noop')}</div><div class="hint" style="padding:0">Fills itself from: ${esc(it.sources.map((x) => L.itemById(S, x).name).join(', '))}.</div>` + histBars(it); break;
      }
      case 'session': {
        const v = (S.logs[it.id] || {})[d] || 0;
        b += `<div>${weekLbl}${daysRow(it, d, 'sday')}</div>`;
        if (inWeek) b += `<button class="bigbtn" data-a="sadd" data-v="${t}">${I.plus}Log a session today</button>`;
        b += `<div><div class="lbl">${esc(L.fmtDay(d))}</div><div class="stepper"><button data-a="sstep" data-v="-1" aria-label="Remove one">−</button><div class="v tnum">${v}<small>session${v === 1 ? '' : 's'}</small></div><button data-a="sstep" data-v="1" aria-label="Add one">+</button></div></div>`;
        b += noteBox(it, d) + histBars(it); break;
      }
      case 'number': {
        const v = (S.logs[it.id] || {})[d] || 0; const steps = it.step || [1];
        b += `<div>${weekLbl}${daysRow(it, d, 'sday')}</div>`;
        b += `<div><div class="lbl">${esc(L.fmtDay(d))}</div><div class="stepper"><button data-a="nstep" data-v="${-steps[0]}" aria-label="Minus ${steps[0]}">−</button><div class="v tnum">${v}<small>${esc(it.unit || '')}</small></div><button data-a="nstep" data-v="${steps[0]}" aria-label="Plus ${steps[0]}">+</button></div></div>`;
        b += `<div class="chips">${steps.map((x) => `<button class="chip" data-a="nstep" data-v="${x}">+${x}${esc(it.unit || '')}</button>`).join('')}<input class="field" id="nset" inputmode="decimal" placeholder="Set exact" style="flex:1;min-width:100px;min-height:40px;padding:8px 12px"></div>`;
        b += noteBox(it, d) + histBars(it); break;
      }
      case 'sleep': {
        const v = (S.logs[it.id] || {})[d]; const last = Object.entries(S.logs[it.id] || {}).sort().pop(); const def = v || (last && last[1]) || { bed: '23:30', wake: '07:00' };
        b += `<div>${weekLbl}${daysRow(it, d, 'sday')}</div>`;
        b += `<div class="stats tnum"><div class="stat"><b>${st.seven}</b><span>nights 7h+</span></div><div class="stat"><b>${st.avg != null ? L.hm(st.avg) : '–'}</b><span>average</span></div><div class="stat"><b class="sm">${st.wakeMin ? st.wakeMin + '–' + st.wakeMax : '–'}</b><span>wake range</span></div></div>`;
        b += `<div><div class="lbl">Night ending ${esc(L.fmtDay(d))}</div><div class="fieldrow"><label><div class="lbl" style="margin-bottom:4px">Bedtime</div><input id="sbed" class="field tnum" type="time" value="${esc(def.bed || '')}"></label><label><div class="lbl" style="margin-bottom:4px">Woke up</div><input id="swake" class="field tnum" type="time" value="${esc(def.wake || '')}"></label></div></div>`;
        b += `<div><div class="lbl">Quality</div><div class="qual">${[1, 2, 3, 4, 5].map((q) => `<button class="${v && v.q === q ? 'on' : ''} ${!v && s.q === q ? 'on' : ''}" data-a="sq" data-v="${q}">${q}</button>`).join('')}</div></div>`;
        b += `<div class="btnrow">${v ? `<button class="bigbtn danger" data-a="sleepdel">Clear</button>` : ''}<button class="bigbtn" data-a="sleepsave">${I.check}${v ? 'Update night' : 'Save night'}</button></div>`;
        b += noteBox(it, d) + histBars(it); break;
      }
      case 'oneliner': case 'yesno': {
        const es = (S.entries[it.id] || []).slice().sort((a, x) => (x.d + x.t).localeCompare(a.d + a.t));
        const latest = es[0];
        b += `<div>${weekLbl}`;
        if (latest) b += `<div class="sh-why" style="margin:0 0 8px">Latest (${esc(L.fmtDay(latest.d))}): ${it.type === 'yesno' ? `<b style="color:#fff">${latest.yes ? 'Yes' : 'No'}</b> ` : ''}${esc(latest.text || '')}</div>`;
        b += '</div>';
        if (it.type === 'yesno') { const yn = s.yn != null ? s.yn : latest ? latest.yes : null; b += `<div class="btnrow"><button class="chip ${yn === true ? 'on' : ''}" data-a="yn" data-v="1">Yes, booked</button><button class="chip ${yn === false ? 'on' : ''}" data-a="yn" data-v="0">Not yet</button></div>`; }
        b += `<textarea id="otext" class="field" placeholder="${esc(it.placeholder || 'What’s the latest?')}"></textarea><button class="bigbtn" data-a="osave">${I.check}Save update · ${esc(L.fmtDay(d))}</button>`;
        b += `<div><div class="lbl">History</div>${entryList(es.slice(0, 12), it, { empty: 'No updates yet.', render: (e) => `${it.type === 'yesno' ? `<b>${e.yes ? 'Yes' : 'No'}</b> ` : ''}${esc(e.text || '')}<small>${esc(L.fmtShort(e.d))}</small>` })}</div>`;
        break;
      }
      case 'list': {
        const f = it.fields || ['Name', 'Note']; const es = (S.entries[it.id] || []).filter((e) => days.includes(e.d));
        b += `<div>${weekLbl}${entryList(es, it, { render: (e) => `${esc(e.name)}${e.line ? `<small>${esc(e.line)}</small>` : ''}` })}</div>`;
        b += `<div><div class="lbl">Add · ${esc(L.fmtDay(d))}</div><div style="display:flex;flex-direction:column;gap:8px"><input id="lname" class="field" placeholder="${esc(f[0])}"><input id="lline" class="field" placeholder="${esc(f[1])}"><div class="days" style="margin-top:2px">${days.map((x) => `<button class="day ${x === d ? 'sel' : ''} ${x > t ? 'future' : ''}" data-a="lday" data-v="${x}"><span>${L.DOW[L.dow(x)].slice(0, 2)}</span><span class="c tnum" style="font-size:14px">${L.parse(x).getDate()}</span></button>`).join('')}</div><button class="bigbtn" data-a="ladd">${I.plus}Add</button></div></div>`;
        if (it.target != null) b += histBars(it); break;
      }
      case 'money': {
        const es = (S.entries[it.id] || []).filter((e) => days.includes(e.d)); const inn = es.filter((e) => e.dir === 'in').reduce((a, e) => a + e.amt, 0); const out = es.filter((e) => e.dir === 'out').reduce((a, e) => a + e.amt, 0);
        const dir = s.dir || 'out'; const biz = s.biz || 'Van logistics';
        b += `<div>${weekLbl}<div class="stats tnum"><div class="stat"><b style="color:var(--green)">£${inn.toLocaleString('en-GB')}</b><span>in</span></div><div class="stat"><b>£${out.toLocaleString('en-GB')}</b><span>out</span></div><div class="stat"><b>${inn - out >= 0 ? '+' : '−'}£${Math.abs(inn - out).toLocaleString('en-GB')}</b><span>net</span></div></div></div>`;
        b += `<div><div class="lbl">Add · ${esc(L.fmtDay(d))}</div><div style="display:flex;flex-direction:column;gap:8px"><div class="btnrow"><button class="chip ${dir === 'in' ? 'on' : ''}" data-a="mdir" data-v="in">Money in</button><button class="chip ${dir === 'out' ? 'on' : ''}" data-a="mdir" data-v="out">Money out</button></div><div class="fieldrow"><input id="mamt" class="field tnum" inputmode="decimal" placeholder="£ amount" style="flex:0 0 38%"><input id="mwhat" class="field" placeholder="What for"></div><div class="chips">${['Van logistics', 'Cars', 'Fit Karma', 'Other'].map((x) => `<button class="chip ${biz === x ? 'on' : ''}" data-a="mbiz" data-v="${x}">${x}</button>`).join('')}</div><button class="bigbtn" data-a="madd">${I.plus}Add entry</button></div></div>`;
        b += `<div><div class="lbl">This week</div>${entryList(es, it, { render: (e) => `<span class="amt ${e.dir === 'in' ? 'in' : ''}">${e.dir === 'in' ? '+' : '−'}£${e.amt.toLocaleString('en-GB')}</span> ${esc(e.what || '')}<small>${esc(e.biz || '')}</small>` })}</div>`;
        break;
      }
      case 'milestone': {
        const m = S.ms[it.id] || {};
        if (it.deadline) b += `<div class="stats tnum"><div class="stat"><b>${esc(L.fmtShort(it.deadline))}</b><span>deadline</span></div><div class="stat"><b>${m.done ? 'Done' : L.diffDays(it.deadline, t) >= 0 ? L.diffDays(it.deadline, t) : 'Late'}</b><span>${m.done ? esc(L.fmtShort(m.done)) : 'days left'}</span></div></div>`;
        if (it.checklist) b += `<div class="checklist"><div class="lbl">Checklist</div><div class="entries">${it.checklist.map((c, i) => { const on = (m.checks || {})[i]; return `<div class="entry" data-a="mcheck" data-v="${i}"><span class="checkbox ${on ? 'on' : ''}">${on ? I.check : ''}</span><div class="what">${esc(c)}${on ? `<small>${esc(L.fmtShort(on))}</small>` : ''}</div></div>`; }).join('')}</div></div>`;
        b += `<button class="bigbtn ${m.done ? 'done' : ''}" data-a="mdone">${m.done ? I.check + 'Done · ' + esc(L.fmtShort(m.done)) : 'Mark as done'}</button>`;
        if (m.done) b += '<div class="hint" style="padding:0">Tap again to reopen it.</div>';
        b += noteBox(it, t);
        const ns = Object.entries(S.notes[it.id] || {}).filter(([x]) => x !== t).sort().reverse();
        if (ns.length) b += `<div><div class="lbl">Earlier notes</div><div class="entries">${ns.map(([x, n]) => `<div class="entry"><div class="when">${esc(L.fmtShort(x))}</div><div class="what">${esc(n)}</div></div>`).join('')}</div></div>`;
        break;
      }
      case 'consistency': {
        const ms = L.midStat(S, it);
        b += `<div class="stats tnum"><div class="stat"><b>${ms.val}</b><span>weeks in a row</span></div><div class="stat"><b>${it.weeks}</b><span>needed</span></div></div><div class="hint" style="padding:0">Counts weeks with ${it.perWeek}+ sessions across ${esc(it.sources.map((x) => L.itemById(S, x).name).join(', '))}. When it reaches ${it.weeks}, it’s time to talk about wrestling or sprints.</div>`;
        let bars = ''; for (let i = 7; i >= 0; i--) { const w = L.addDays(V.ws, -7 * i); const n = it.sources.reduce((a, x) => a + L.weekStat(S, L.itemById(S, x), w).val, 0); bars += `<div class="b ${n >= it.perWeek ? 'hit' : ''} ${w === V.ws ? 'cur' : ''}"><i style="height:${Math.min(46, n * 13) + 2}px"></i>${L.parse(w).getDate()}/${L.parse(w).getMonth() + 1}</div>`; }
        b += `<div><div class="lbl">Sessions per week</div><div class="hist tnum">${bars}</div></div>`; break;
      }
      case 'counter': {
        const ms = L.midStat(S, it);
        b += `<div class="stats tnum"><div class="stat"><b>${t < it.from ? 0 : ms.val}</b><span>people so far</span></div><div class="stat"><b>${it.target}</b><span>goal</span></div></div><div class="hint" style="padding:0">Counts everyone logged under “${esc(L.itemById(S, it.source).name)}” from ${esc(L.fmtDay(it.from))}.</div>`; break;
      }
    }
    return [head, b];
  }

  function eventSheet(s) {
    const e = s.ev; const isNew = !S.events.find((x) => x.id === e.id);
    const head = `<div class="sh-kicker">${isNew ? 'New event' : 'Event'}</div><div class="sh-title">${esc(e.title || 'Untitled')}</div>`;
    const tp = S.plan.themes.map((t) => `<button class="tp ${e.theme === t.id ? 'on' : ''}" data-a="evtheme" data-v="${t.id}" aria-label="${esc(t.name)}" style="${e.theme === t.id ? '' : `color:${t.color}`}">${I[t.icon]}</button>`).join('');
    const b = `<input id="evtitle" class="field" placeholder="Title" value="${esc(e.title || '')}">
      <div class="toggle-row"><span>All day</span><button class="sw ${e.allDay ? 'on' : ''}" data-a="evallday" aria-label="All day"></button></div>
      <div class="fieldrow"><label><div class="lbl" style="margin-bottom:4px">Starts</div><input id="evstart" class="field" type="date" value="${esc(e.start)}"></label><label><div class="lbl" style="margin-bottom:4px">Ends</div><input id="evend" class="field" type="date" value="${esc(e.end || e.start)}"></label></div>
      <div class="fieldrow" ${e.allDay ? 'hidden' : ''} id="evtimes"><label><div class="lbl" style="margin-bottom:4px">From</div><input id="evst" class="field tnum" type="time" value="${esc(e.startTime || '19:00')}"></label><label><div class="lbl" style="margin-bottom:4px">To</div><input id="evet" class="field tnum" type="time" value="${esc(e.endTime || '20:00')}"></label></div>
      <div class="fieldrow"><label><div class="lbl" style="margin-bottom:4px">Repeat</div><select id="evrep" class="field">${[['none', 'Never'], ['daily', 'Every day'], ['weekly', 'Every week'], ['monthly', 'Every month']].map(([k, l]) => `<option value="${k}" ${(e.repeat || 'none') === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label><label><div class="lbl" style="margin-bottom:4px">Until</div><input id="evuntil" class="field" type="date" value="${esc(e.until || '')}"></label></div>
      <input id="evloc" class="field" placeholder="Location" value="${esc(e.location || '')}">
      <textarea id="evnote" class="field" placeholder="Note">${esc(e.note || '')}</textarea>
      <div><div class="lbl">Theme</div><div class="themepick">${tp}</div></div>
      <div class="btnrow">${isNew ? '' : '<button class="bigbtn danger" data-a="evdel">Delete</button>'}<button class="bigbtn" data-a="evsave">${I.check}Save</button></div>`;
    return [head, b];
  }
  function journalSheet(s) {
    const j = S.journal.find((x) => x.id === s.id); if (!j) return ['', ''];
    const head = `<div class="sh-kicker">Journal · ${esc(L.fmtDay(j.ts.slice(0, 10)))} ${esc(j.ts.slice(11, 16))}</div><div class="sh-title">Edit entry</div>`;
    const b = `<textarea id="jedit" class="field" style="min-height:200px">${esc(j.text)}</textarea><div class="themepick">${S.plan.themes.map((t) => `<button class="tp ${(s.theme !== undefined ? s.theme : j.theme) === t.id ? 'on' : ''}" data-a="jetag" data-v="${t.id}" aria-label="${esc(t.name)}">${I[t.icon]}</button>`).join('')}</div><div class="btnrow"><button class="bigbtn danger" data-a="jdel">Delete</button><button class="bigbtn" data-a="jupd">${I.check}Save</button></div>`;
    return [head, b];
  }

  // ───────── actions ─────────
  function readEvent() {
    const e = V.sheet.ev; const g = (id) => ($('#' + id) || {}).value;
    e.title = (g('evtitle') || '').trim(); e.start = g('evstart') || e.start; e.end = g('evend') || e.start; if (e.end < e.start) e.end = e.start;
    e.startTime = g('evst'); e.endTime = g('evet'); e.repeat = g('evrep'); e.until = g('evuntil') || ''; e.location = (g('evloc') || '').trim(); e.note = (g('evnote') || '').trim();
    return e;
  }
  const A = {
    theme(v) { if (S.ui.screen === 'theme' && S.ui.theme === v) return; S.ui.theme = v; S.ui.screen = 'theme'; V.sel = null; sfx('nav'); save(); render(); $('#panel').scrollTop = 0; },
    backlog() { S.ui.screen = 'backlog'; sfx('nav'); save(); render(); },
    nav(v) { if (v === 'themes') { if (S.ui.screen !== 'theme' && S.ui.screen !== 'backlog') S.ui.screen = 'theme'; } else S.ui.screen = v; if (v === 'calendar') { V.calDay = null; } if (v === 'export') V.exWs = null; sfx('nav'); save(); render(); $('#panel').scrollTop = 0; },
    wk(v) { const n = Number(v); V.ws = n === 0 ? CW() : L.addDays(V.ws, 7 * n); if (V.ws > CW()) V.ws = CW(); sfx('nav'); render(); },
    lt() { V.ltOpen[S.ui.theme] = !V.ltOpen[S.ui.theme]; render(); },
    hidehint() { S.seen.installHint = 1; save(); render(); },
    q(v) {
      const it = L.itemById(S, v); const t = T();
      if (it.type === 'tick') toggleTick(v, t); else addSession(v, t, 1);
      const b = document.querySelector(`[data-a="q"][data-v="${v}"] .badge`); if (b) b.classList.add('pop');
      if (it.type === 'session') toast(`${it.name}: ${(S.logs[v] || {})[t]} today`);
    },
    row(v) { V.sel = v; render(); openSheet({ kind: 'item', id: v }); },
    close() { closeSheet(); },
    tday(v) { toggleTick(V.sheet.id, v); },
    sday(v) { V.sheet.day = v; renderSheet(); },
    sadd(v) { V.sheet.day = v; addSession(V.sheet.id, v, 1); },
    sstep(v) { addSession(V.sheet.id, V.sheet.day, Number(v)); },
    nstep(v) { const id = V.sheet.id; const d = V.sheet.day; setNumber(id, d, ((S.logs[id] || {})[d] || 0) + Number(v)); },
    sq(v) { V.sheet.q = Number(v); const v0 = (S.logs[V.sheet.id] || {})[V.sheet.day]; if (v0) { v0.q = Number(v); afterLog(true); } else { const bed = $('#sbed').value, wake = $('#swake').value; renderSheet(); $('#sbed').value = bed; $('#swake').value = wake; } },
    sleepsave() {
      const bed = $('#sbed').value; const wake = $('#swake').value; if (!bed || !wake) { toast('Add a bedtime and wake time'); return; }
      const o = S.logs[V.sheet.id] = S.logs[V.sheet.id] || {}; const prev = o[V.sheet.day] || {};
      o[V.sheet.day] = { bed, wake, q: V.sheet.q || prev.q || null }; V.sheet.q = null; afterLog(true); toast('Night saved');
    },
    sleepdel() { delete (S.logs[V.sheet.id] || {})[V.sheet.day]; afterLog(false); },
    yn(v) { V.sheet.yn = v === '1'; const txt = $('#otext').value; renderSheet(); $('#otext').value = txt; },
    osave() {
      const it = L.itemById(S, V.sheet.id); const text = $('#otext').value.trim();
      if (it.type === 'oneliner' && !text) { toast('Write the update first'); return; }
      if (it.type === 'yesno' && V.sheet.yn == null) { toast('Pick yes or not yet'); return; }
      const e = { d: V.sheet.day, text }; if (it.type === 'yesno') e.yes = V.sheet.yn; addEntry(it.id, e); toast('Update saved');
    },
    lday(v) { const a = $('#lname').value, b = $('#lline').value; V.sheet.day = v; renderSheet(); $('#lname').value = a; $('#lline').value = b; },
    ladd() { const name = $('#lname').value.trim(); if (!name) { toast('Add a name first'); return; } addEntry(V.sheet.id, { d: V.sheet.day, name, line: $('#lline').value.trim() }); toast('Added'); },
    edel(v) { delEntry(V.sheet.id, v); },
    mdir(v) { const a = $('#mamt').value, w = $('#mwhat').value; V.sheet.dir = v; renderSheet(); $('#mamt').value = a; $('#mwhat').value = w; },
    mbiz(v) { const a = $('#mamt').value, w = $('#mwhat').value; V.sheet.biz = v; renderSheet(); $('#mamt').value = a; $('#mwhat').value = w; },
    madd() {
      const amt = parseFloat(($('#mamt').value || '').replace(/[£,\s]/g, '')); if (!(amt > 0)) { toast('Enter an amount'); return; }
      addEntry(V.sheet.id, { d: V.sheet.day, amt: Math.round(amt * 100) / 100, dir: V.sheet.dir || 'out', what: $('#mwhat').value.trim(), biz: V.sheet.biz || 'Van logistics' }); toast('Entry added');
    },
    mdone() { const m = S.ms[V.sheet.id] = S.ms[V.sheet.id] || {}; if (m.done) { m.done = null; afterLog(false); } else { m.done = T(); m.touched = T(); afterLog(true); } },
    mcheck(v) { const m = S.ms[V.sheet.id] = S.ms[V.sheet.id] || {}; m.checks = m.checks || {}; if (m.checks[v]) { delete m.checks[v]; afterLog(false); } else { m.checks[v] = T(); afterLog(true); } },
    noop() {},
    // calendar
    calday(v) { V.calDay = v; V._scrolled = false; sfx('nav'); render(); },
    calback() { V.calDay = null; render(); },
    dayshift(v) { V.calDay = L.addDays(V.calDay, Number(v)); V._scrolled = false; V.ws = L.weekStart(V.calDay) > CW() ? V.ws : L.weekStart(V.calDay); render(); },
    evnew(v) { openSheet({ kind: 'event', ev: { id: uid(), title: '', start: v, end: v, allDay: false, startTime: '19:00', endTime: '20:00', repeat: 'none', theme: null } }); },
    evopen(v) { const e = S.events.find((x) => x.id === v); if (e) openSheet({ kind: 'event', ev: JSON.parse(JSON.stringify(e)) }); },
    evallday() { readEvent(); V.sheet.ev.allDay = !V.sheet.ev.allDay; renderSheet(); },
    evtheme(v) { readEvent(); V.sheet.ev.theme = V.sheet.ev.theme === v ? null : v; renderSheet(); },
    evsave() {
      const e = readEvent(); if (!e.title) { toast('Give it a title'); return; }
      const i = S.events.findIndex((x) => x.id === e.id); if (i >= 0) S.events[i] = e; else S.events.push(e);
      save(); sfx('tick'); buzz(); closeSheet(); toast('Saved');
    },
    evdel() { if (!V.sheet.confirmDel) { V.sheet.confirmDel = true; const btn = $('[data-a="evdel"]'); btn.textContent = 'Tap again to delete'; return; } S.events = S.events.filter((x) => x.id !== V.sheet.ev.id); save(); closeSheet(); toast('Deleted'); },
    // journal
    jtag(v) { V.jDraft = $('#jtext').value; V.jTheme = V.jTheme === v ? null : v; render(); },
    jfilter(v) { V.jDraft = $('#jtext').value; V.jFilter = v || null; render(); },
    jsave() {
      const text = $('#jtext').value.trim(); if (!text) { toast('Write something first'); return; }
      const d = new Date(); S.journal.push({ id: uid(), ts: `${L.ymd(d)}T${nowTime()}`, text, theme: V.jTheme || null });
      V.jDraft = ''; V.jTheme = null; save(); sfx('tick'); buzz(); render(); toast('Entry saved');
    },
    jopen(v) { openSheet({ kind: 'journal', id: v }); },
    jetag(v) { const j = S.journal.find((x) => x.id === V.sheet.id); const cur = V.sheet.theme !== undefined ? V.sheet.theme : j.theme; const txt = $('#jedit').value; V.sheet.theme = cur === v ? null : v; renderSheet(); $('#jedit').value = txt; },
    jupd() { const j = S.journal.find((x) => x.id === V.sheet.id); j.text = $('#jedit').value.trim() || j.text; if (V.sheet.theme !== undefined) j.theme = V.sheet.theme; save(); closeSheet(); toast('Saved'); },
    jdel() { if (!V.sheet.confirmDel) { V.sheet.confirmDel = true; $('[data-a="jdel"]').textContent = 'Tap again to delete'; return; } S.journal = S.journal.filter((x) => x.id !== V.sheet.id); save(); closeSheet(); toast('Deleted'); },
    // export
    exwk(v) { V.exWs = L.addDays(V.exWs, 7 * Number(v)); if (V.exWs > CW()) V.exWs = CW(); render(); },
    copy() {
      const txt = L.exportText(S, V.exWs, `${L.fmtDay(T())} ${nowTime()}`);
      const ok = () => { sfx('tick'); buzz(); toast('Copied. Paste it into the review chat.'); };
      const fallback = () => { const ta = document.createElement('textarea'); ta.value = txt; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.top = '-1000px'; document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, txt.length); let done = false; try { done = document.execCommand('copy'); } catch (e) { done = false; } ta.remove(); if (done) ok(); else { const pv = $('#pv'); const r = document.createRange(); r.selectNodeContents(pv); const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(r); toast('Text selected. Tap Copy.'); } };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(ok, fallback); else fallback();
    },
    plancheck() { V.planText = $('#plantext').value; V.planCheck = L.parsePlanUpdate(S, V.planText); render(); },
    plancancel() { V.planCheck = null; V.planText = ''; render(); },
    planapply() { if (V.planCheck && V.planCheck.apply) { const first = !S.plan.themes.length; V.planCheck.apply(); if (first) { const t = T(); S.plan.items.forEach((i) => { i.added = t; }); S.ui.screen = 'theme'; S.ui.theme = S.plan.themes[0].id; } save(); V.planCheck = null; V.planText = ''; sfx('banner'); render(); toast('Plan updated'); } },
    backup() {
      const data = JSON.stringify({ app: 'A MAN', exported: new Date().toISOString(), state: S }, null, 1);
      const name = `aman-backup-${T()}.json`; const blob = new Blob([data], { type: 'application/json' });
      const mark = () => { S.lastBackup = T(); save(); render(); toast('Backup saved'); };
      let file = null; try { file = new File([blob], name, { type: 'application/json' }); } catch (e) { file = null; }
      if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
        navigator.share({ files: [file], title: 'A MAN backup' }).then(mark).catch((e) => { if (e && e.name !== 'AbortError') toast('Backup didn’t save'); });
      } else { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); mark(); }
    },
    restorecancel() { V.restore = null; render(); },
    restoreok() { if (V.restore) { S = migrate(V.restore.state); V.restore = null; V.ws = CW(); save(); render(); toast('Backup restored'); } },
    sound() { S.settings.sound = !S.settings.sound; save(); render(); if (S.settings.sound) sfx('tick'); },
  };

  // ───────── events wiring ─────────
  document.addEventListener('click', (ev) => {
    ac();
    const el = ev.target.closest('[data-a]'); if (!el) return;
    if (el.tagName === 'LABEL') return;
    const a = el.getAttribute('data-a'); const v = el.getAttribute('data-v');
    if (A[a]) { ev.preventDefault(); ev.stopPropagation(); A[a](v); }
  });
  $('#scrim').addEventListener('click', closeSheet);
  document.addEventListener('change', (ev) => {
    const t = ev.target;
    if (t.id === 'note') {
      const id = t.dataset.item, d = t.dataset.day; const txt = t.value.trim(); const o = S.notes[id] = S.notes[id] || {};
      if (txt) o[d] = txt; else delete o[d];
      const it = L.itemById(S, id); if (it && it.section === 'mid') { const m = S.ms[id] = S.ms[id] || {}; m.touched = L.today(); }
      save(); toast('Note saved'); render();
    } else if (t.id === 'nset') {
      const v = parseFloat(t.value); if (!isNaN(v)) setNumber(V.sheet.id, V.sheet.day, v);
    } else if (t.id === 'restore' && t.files && t.files[0]) {
      const r = new FileReader();
      r.onload = () => { try { const o = JSON.parse(r.result); const st = o.state || o; if (!st.plan || !st.logs) throw new Error('bad'); V.restore = { state: st, when: o.exported ? L.fmtDay(L.ymd(new Date(o.exported))) : 'file' }; } catch (e) { toast('That file isn’t an A MAN backup'); V.restore = null; } render(); };
      r.readAsText(t.files[0]);
    }
  });

  // swipe left/right on the panel to change week (themes + calendar)
  let sx = 0, sy = 0, st0 = 0;
  const panel = $('#panel');
  panel.addEventListener('touchstart', (e) => { const p = e.touches[0]; sx = p.clientX; sy = p.clientY; st0 = Date.now(); }, { passive: true });
  panel.addEventListener('touchend', (e) => {
    const p = e.changedTouches[0]; const dx = p.clientX - sx; const dy = p.clientY - sy;
    if (Date.now() - st0 > 600 || Math.abs(dx) < 70 || Math.abs(dy) > 45) return;
    const scr = S.ui.screen;
    if (scr === 'theme' || (scr === 'calendar' && !V.calDay)) { if (dx > 0) A.wk(-1); else if (V.ws < CW()) A.wk(1); }
    else if (scr === 'calendar' && V.calDay) A.dayshift(dx > 0 ? -1 : 1);
  }, { passive: true });

  // re-check on return to the app (new day / new week)
  let lastDay = T();
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { if (T() !== lastDay) { lastDay = T(); if (V.ws < CW() && V.ws === L.addDays(CW(), -7)) V.ws = CW(); } checkRollover(); render(); } });

  // ───────── boot ─────────
  if (!S.plan || !S.plan.items) S = L.freshState(window.DEFAULT_PLAN);
  checkRollover(); render(); save();
  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
  window.__aman = { get S() { return S; }, set S(v) { S = v; }, render, V, A };
})();
