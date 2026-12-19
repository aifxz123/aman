/* A MAN · core logic (no DOM). Shared by the app and the tests. */
(function (root) {
  // ───────── dates (local time, YYYY-MM-DD strings) ─────────
  const pad = (n) => String(n).padStart(2, '0');
  const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parse = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
  const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return ymd(d); };
  const diffDays = (a, b) => Math.round((parse(a) - parse(b)) / 86400000); // a - b
  const today = () => ymd(new Date());
  // Week runs Saturday → Friday
  const weekStart = (s) => { const d = parse(s); const off = (d.getDay() + 1) % 7; d.setDate(d.getDate() - off); return ymd(d); };
  const weekDays = (ws) => Array.from({ length: 7 }, (_, i) => addDays(ws, i));
  const DOW = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  const DOW_S = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const dow = (s) => parse(s).getDay();
  const fmtDay = (s) => `${DOW_S[dow(s)]} ${parse(s).getDate()} ${MON[parse(s).getMonth()]}`;
  const fmtShort = (s) => `${parse(s).getDate()} ${MON[parse(s).getMonth()]}`;
  const fmtWeek = (ws) => { const we = addDays(ws, 6); return `Sat ${fmtShort(ws)} – Fri ${fmtShort(we)} ${parse(we).getFullYear()}`; };

  // ───────── state ─────────
  function freshState(plan, now) {
    const t = now || today();
    const p = JSON.parse(JSON.stringify(plan));
    const ws = weekStart(t);
    p.items.forEach((it) => { it.added = t; });
    return {
      v: 1, created: t, plan: { themes: p.themes, items: p.items, longTerm: p.longTerm, backlog: p.backlog },
      bossHistory: p.firstBoss ? { [ws]: p.firstBoss } : {},
      logs: {}, entries: {}, ms: {}, notes: {}, events: [], journal: [],
      seen: {}, lastWs: ws, lastBackup: null, settings: { sound: true }, ui: { screen: 'theme', theme: 'fit' },
    };
  }

  const itemById = (S, id) => S.plan.items.find((i) => i.id === id);
  const themeById = (S, id) => S.plan.themes.find((t) => t.id === id);
  // An item belongs to a week if it was live at some point during it
  const activeIn = (it, ws) => (!it.archived || it.archived > ws) && (!it.added || weekStart(it.added) <= ws);
  // A finished milestone drops off from the week after it was finished
  const doneBefore = (S, it, ws) => it.type === 'milestone' && !!(S.ms[it.id] || {}).done && weekStart(S.ms[it.id].done) < ws;
  const itemsFor = (S, themeId, section, ws) => S.plan.items.filter((i) => i.themes.includes(themeId) && i.section === section && activeIn(i, ws) && !doneBefore(S, i, ws));
  const allWeekItems = (S, ws) => S.plan.items.filter((i) => i.section === 'week' && activeIn(i, ws) && !doneBefore(S, i, ws));

  const DAILY_TYPES = ['tick', 'session', 'number', 'sleep'];
  const ENTRY_TYPES = ['oneliner', 'yesno', 'list', 'money'];

  function dayVal(S, it, d) {
    if (it.type === 'derived') return it.sources.every((s) => !!(S.logs[s] || {})[d]) ? 1 : 0;
    if (DAILY_TYPES.includes(it.type)) return (S.logs[it.id] || {})[d] || 0;
    if (ENTRY_TYPES.includes(it.type)) return (S.entries[it.id] || []).filter((e) => e.d === d).length;
    return 0;
  }
  const isLogged = (v) => !!v && (typeof v === 'object' || v > 0);

  function sleepHours(v) {
    if (!v || !v.bed || !v.wake) return null;
    const [bh, bm] = v.bed.split(':').map(Number); const [wh, wm] = v.wake.split(':').map(Number);
    let mins = (wh * 60 + wm) - (bh * 60 + bm); if (mins <= 0) mins += 1440;
    return mins / 60;
  }
  const hm = (h) => `${Math.floor(h)}h${pad(Math.round((h % 1) * 60))}`;

  // Weekly result for one item
  function weekStat(S, it, ws) {
    const days = weekDays(ws);
    const vals = days.map((d) => dayVal(S, it, d));
    const target = it.target == null ? null : it.target;
    const r = { days, vals, target, val: 0, hit: false, text: '', unit: '' };
    switch (it.type) {
      case 'tick': case 'derived':
        r.val = vals.filter((v) => v > 0).length; r.text = target ? `${r.val}/${target}` : `${r.val}/7`; break;
      case 'session':
        r.val = vals.reduce((a, b) => a + (b || 0), 0); r.text = target ? `${r.val}/${target}` : `${r.val}`; break;
      case 'number': {
        r.val = Math.round(vals.reduce((a, b) => a + (b || 0), 0) * 100) / 100; r.unit = it.unit || '';
        r.text = target ? `${r.val}/${target}${r.unit ? ' ' + r.unit : ''}` : `${r.val}${r.unit}`; break;
      }
      case 'sleep': {
        const logs = days.map((d) => (S.logs[it.id] || {})[d]).filter(Boolean);
        r.val = logs.length; const hrs = logs.map(sleepHours).filter((h) => h != null);
        r.seven = hrs.filter((h) => h >= 7).length; r.avg = hrs.length ? hrs.reduce((a, b) => a + b, 0) / hrs.length : null;
        const q = logs.map((l) => l.q).filter(Boolean); r.q = q.length ? q.reduce((a, b) => a + b, 0) / q.length : null;
        const wakes = logs.map((l) => l.wake).filter(Boolean).sort(); r.wakeMin = wakes[0]; r.wakeMax = wakes[wakes.length - 1];
        r.text = `${r.val}/${target || 7}`; r.sub = `7h+ ${r.seven}`; break;
      }
      case 'oneliner': {
        const es = (S.entries[it.id] || []).filter((e) => days.includes(e.d));
        r.val = es.length ? 1 : 0; r.latest = latestEntry(S, it.id, addDays(ws, 6));
        r.text = es.length ? `Updated ${DOW_S[dow(es[es.length - 1].d)]}` : 'Not updated'; break;
      }
      case 'yesno': {
        const l = latestEntry(S, it.id, addDays(ws, 6)); r.latest = l;
        r.val = l && l.yes ? 1 : 0; r.text = l ? (l.yes ? 'Yes' : 'No') : 'Not set'; break;
      }
      case 'list': {
        const es = (S.entries[it.id] || []).filter((e) => days.includes(e.d)); r.list = es;
        r.val = es.length; r.text = target ? `${r.val}/${target}` : `${r.val}`; break;
      }
      case 'milestone': {
        const m = S.ms[it.id] || {}; r.val = m.done ? 1 : 0; r.doneOn = m.done || null;
        r.text = m.done ? 'Done' : it.deadline ? fmtShort(it.deadline).toUpperCase() : 'To do'; break;
      }
      case 'money': {
        const es = (S.entries[it.id] || []).filter((e) => days.includes(e.d)); r.list = es;
        r.val = es.length ? 1 : 0; r.net = es.reduce((a, e) => a + (e.dir === 'in' ? 1 : -1) * e.amt, 0);
        r.text = es.length ? `${r.net >= 0 ? '+' : '−'}£${Math.abs(Math.round(r.net)).toLocaleString('en-GB')}` : 'No entries'; break;
      }
    }
    r.hit = target != null && r.val >= target;
    r.stretchHit = it.stretch != null && r.val >= it.stretch;
    return r;
  }

  function latestEntry(S, id, upTo) {
    const es = (S.entries[id] || []).filter((e) => !upTo || e.d <= upTo);
    return es.length ? es.slice().sort((a, b) => (a.d + (a.t || '')).localeCompare(b.d + (b.t || '')))[es.length - 1] : null;
  }

  // Mid-term status
  function midStat(S, it, asOf) {
    const t = asOf || today();
    if (it.type === 'consistency') {
      let ws = weekStart(t); let run = 0;
      const ok = (w) => it.sources.reduce((a, s) => a + weekStat(S, itemById(S, s), w).val, 0) >= it.perWeek;
      if (!ok(ws)) ws = addDays(ws, -7); // current week may still be in progress
      while (ok(ws) && run < 52) { run++; ws = addDays(ws, -7); }
      return { done: run >= it.weeks, text: `${Math.min(run, it.weeks)}/${it.weeks} wks`, val: run };
    }
    if (it.type === 'counter') {
      const n = (S.entries[it.source] || []).filter((e) => e.d >= it.from && e.d <= t).length;
      return { done: n >= it.target, text: t < it.from ? `From ${fmtShort(it.from)}` : `${n}/${it.target}`, val: n };
    }
    const m = S.ms[it.id] || {};
    if (it.checklist) {
      const n = it.checklist.filter((_, i) => (m.checks || {})[i]).length;
      return { done: !!m.done || n === it.checklist.length, doneOn: m.done || null, text: `${n}/${it.checklist.length}`, val: n };
    }
    return { done: !!m.done, doneOn: m.done || null, text: m.done ? 'Done' : (it.deadline ? fmtShort(it.deadline).toUpperCase() : ''), val: m.done ? 1 : 0 };
  }

  // ───────── points (computed from logs, so edits never drift) ─────────
  const P = { log: 1, target: 10, milestone: 10, boss: 25, theme: 50 };

  function themeFinished(S, themeId, ws) {
    const its = itemsFor(S, themeId, 'week', ws).filter((i) => i.target != null);
    return its.length > 0 && its.every((i) => weekStat(S, i, ws).hit);
  }

  function bossDone(S, ws) {
    const id = S.bossHistory[ws]; if (!id) return false;
    const it = itemById(S, id); if (!it) return false;
    if (it.section === 'week') return weekStat(S, it, ws).hit;
    const st = midStat(S, it, addDays(ws, 6));
    if (st.doneOn) return st.doneOn >= ws && st.doneOn <= addDays(ws, 6);
    return st.done;
  }

  function weekPoints(S, ws) {
    const days = weekDays(ws); let pts = 0; const parts = { logs: 0, targets: 0, milestones: 0, boss: 0, themes: 0 };
    allWeekItems(S, ws).forEach((it) => {
      if (it.type === 'derived') return;
      days.forEach((d) => { if (isLogged(dayVal(S, it, d))) parts.logs += P.log; });
      if (weekStat(S, it, ws).hit) parts.targets += P.target;
    });
    S.plan.items.filter((i) => i.section === 'mid' && i.type === 'milestone').forEach((it) => {
      const m = S.ms[it.id]; if (m && m.done && m.done >= ws && m.done <= days[6]) parts.milestones += P.milestone;
    });
    if (bossDone(S, ws)) parts.boss = P.boss;
    S.plan.themes.forEach((t) => { if (themeFinished(S, t.id, ws)) parts.themes += P.theme; });
    pts = parts.logs + parts.targets + parts.milestones + parts.boss + parts.themes;
    return { total: pts, parts };
  }

  function firstWeek(S) {
    let first = weekStart(S.created);
    const scan = (d) => { if (d && weekStart(d) < first) first = weekStart(d); };
    Object.values(S.logs).forEach((o) => Object.keys(o).forEach(scan));
    Object.values(S.entries).forEach((a) => a.forEach((e) => scan(e.d)));
    Object.values(S.ms).forEach((m) => scan(m.done));
    return first;
  }
  function totalPoints(S, upTo) {
    let ws = firstWeek(S); const end = weekStart(upTo || today()); let sum = 0; let guard = 0;
    while (ws <= end && guard++ < 600) { sum += weekPoints(S, ws).total; ws = addDays(ws, 7); }
    return sum;
  }

  // ───────── attention (gold diamonds) & daily pending (pink bar) ─────────
  function lastTouched(S, it) {
    let last = it.added || S.created;
    const bump = (d) => { if (d && d > last) last = d; };
    if (DAILY_TYPES.includes(it.type)) Object.keys(S.logs[it.id] || {}).forEach(bump);
    if (ENTRY_TYPES.includes(it.type)) (S.entries[it.id] || []).forEach((e) => bump(e.d));
    const m = S.ms[it.id]; if (m) { bump(m.touched); bump(m.done); Object.values(m.checks || {}).forEach(bump); }
    Object.keys(S.notes[it.id] || {}).forEach(bump);
    return last;
  }

  function attention(S, it, t) {
    t = t || today();
    // Only deadlines raise a flag. No "no log for X days" or "untouched" nags.
    if (it.type !== 'milestone' || !it.deadline || (S.ms[it.id] || {}).done) return null;
    const left = diffDays(it.deadline, t);
    if (left > 7) return null;
    return left < 0 ? `Overdue by ${-left} days` : left === 0 ? 'Due today' : `Due in ${left} days`;
  }

  const themeAttention = (S, themeId, t) => S.plan.items.filter((i) => i.themes.includes(themeId) && activeIn(i, weekStart(t || today()))).some((i) => attention(S, i, t));
  function themeDailyPending(S, themeId, t) {
    t = t || today();
    return itemsFor(S, themeId, 'week', weekStart(t)).some((i) => ((i.type === 'tick' && i.target >= 7) || i.type === 'sleep') && !isLogged(dayVal(S, i, t)));
  }
  const backlogDue = (S, t) => { const ws = weekStart(t || today()); const we = addDays(ws, 6); return S.plan.backlog.filter((b) => b.revisit >= ws && b.revisit <= we); };

  // ───────── calendar ─────────
  function occursOn(ev, d) {
    const span = ev.end && ev.end > ev.start ? diffDays(ev.end, ev.start) : 0;
    const rep = ev.repeat || 'none';
    for (let k = 0; k <= span; k++) {
      const s = addDays(d, -k); // candidate occurrence start
      if (s < ev.start) continue;
      if (ev.until && s > ev.until) continue;
      if (rep === 'none' && s === ev.start) return true;
      if (rep === 'daily') return true;
      if (rep === 'weekly' && diffDays(s, ev.start) % 7 === 0) return true;
      if (rep === 'monthly' && parse(s).getDate() === parse(ev.start).getDate()) return true;
    }
    return false;
  }
  function eventsOn(S, d) {
    const list = S.events.filter((e) => occursOn(e, d)).map((e) => ({ ...e, kind: 'event', multi: e.end && e.end > e.start }));
    if (dow(d) === 6) list.push({ id: '_review', kind: 'auto', title: 'Weekly review with Claude', allDay: false, startTime: '11:00', endTime: '12:00', note: 'Paste the export into the weekly review chat.', gold: true });
    S.plan.items.filter((i) => i.deadline && !i.archived && i.deadline === d).forEach((i) => {
      const st = midStat(S, i, d);
      list.push({ id: '_ms_' + i.id, kind: 'deadline', itemId: i.id, title: `${st.done ? 'Done: ' : 'Deadline: '}${i.name}`, allDay: true, theme: i.themes[0], gold: !st.done });
    });
    S.plan.backlog.filter((b) => b.revisit === d).forEach((b) => list.push({ id: '_bl_' + b.name, kind: 'backlog', title: `Backlog revisit: ${b.name}`, allDay: true, muted: true }));
    return list.sort((a, b) => (a.allDay === b.allDay ? (a.startTime || '').localeCompare(b.startTime || '') : a.allDay ? -1 : 1));
  }

  // ───────── export text ─────────
  function exportText(S, ws, nowStamp) {
    const days = weekDays(ws); const we = days[6]; const L = [];
    const wp = weekPoints(S, ws);
    L.push('A MAN · WEEKLY EXPORT');
    L.push(`Week: ${fmtWeek(ws)}${nowStamp ? ' · exported ' + nowStamp : ''}`);
    L.push(`Points this week: +${wp.total} (logs ${wp.parts.logs}, targets ${wp.parts.targets}, milestones ${wp.parts.milestones}, boss ${wp.parts.boss}, themes finished ${wp.parts.themes}) · total ${totalPoints(S, we)}`);
    const bossId = S.bossHistory[ws];
    if (bossId) { const b = itemById(S, bossId); L.push(`Boss of the week: ${b ? b.name : bossId} — ${bossDone(S, ws) ? 'BEATEN' : 'NOT DONE'}`); }
    let hits = 0, total = 0;
    L.push(''); L.push('== SCORECARD ==');
    S.plan.themes.forEach((t) => {
      const its = itemsFor(S, t.id, 'week', ws); if (!its.length) return;
      L.push(`${t.name.toUpperCase()}${themeFinished(S, t.id, ws) ? ' — THEME FINISHED' : ''}`);
      its.forEach((it) => {
        if (it.themes[0] !== t.id) { L.push(`- ${it.name}: see ${themeById(S, it.themes[0]).name} (shared item)`); return; }
        const st = weekStat(S, it, ws);
        const mark = it.target == null ? '' : st.hit ? ' HIT' : ' MISS';
        if (it.target != null) { total++; if (st.hit) hits++; }
        const dayList = (pred) => days.filter((d, i) => pred(st.vals[i])).map((d) => DOW_S[dow(d)]).join(', ');
        let line = `- ${it.name}: `;
        switch (it.type) {
          case 'tick': case 'derived': {
            line += `${st.val}/${it.target || 7}${mark}`;
            if (it.inverse) line += st.val ? ` (days alone: ${dayList((v) => v > 0)})` : ' (no days alone)';
            else if (st.val < 7) line += st.val ? ` (done: ${dayList((v) => v > 0)}; missed: ${dayList((v) => !v)})` : ' (none)';
            break;
          }
          case 'session': line += `${st.val}/${it.target}${mark}${it.stretch ? ` (stretch ${it.stretch})` : ''}${st.val ? ` (${days.map((d, i) => st.vals[i] ? DOW_S[dow(d)] + (st.vals[i] > 1 ? ' x' + st.vals[i] : '') : null).filter(Boolean).join(', ')})` : ''}`; break;
          case 'number': line += `${st.val}${it.unit || ''}${it.target != null ? ` / ${it.target}${it.unit || ''}${mark}` : ''}${it.stretch ? ` (stretch ${it.stretch})` : ''}`; break;
          case 'sleep': {
            line += `logged ${st.val}/7 nights${mark} · 7h+ on ${st.seven}/${st.val}`;
            if (st.avg != null) line += ` · avg ${hm(st.avg)}`;
            if (st.wakeMin) line += ` · wake ${st.wakeMin}–${st.wakeMax}`;
            if (st.q != null) line += ` · avg quality ${st.q.toFixed(1)}/5`;
            const det = days.map((d) => { const v = (S.logs[it.id] || {})[d]; if (!v) return null; const h = sleepHours(v); return `${DOW_S[dow(d)]} ${v.bed || '?'}→${v.wake || '?'}${h != null ? ' (' + hm(h) + ')' : ''}${v.q ? ' q' + v.q : ''}`; }).filter(Boolean);
            if (det.length) line += `\n    nights: ${det.join(' | ')}`;
            break;
          }
          case 'oneliner': { const es = (S.entries[it.id] || []).filter((e) => days.includes(e.d)); line += es.length ? `${mark.trim() ? mark.trim() + ' — ' : ''}` + es.map((e) => `[${DOW_S[dow(e.d)]}] "${e.text}"`).join(' ') : `NOT UPDATED${mark}${st.latest ? ` (last: "${st.latest.text}", ${fmtShort(st.latest.d)})` : ''}`; break; }
          case 'yesno': line += st.latest ? `${st.latest.yes ? 'YES' : 'NO'}${mark}${st.latest.text ? ' — ' + st.latest.text : ''}` : `NOT SET${mark}`; break;
          case 'list': line += `${st.val}${it.target != null ? '/' + it.target + mark : ''}${st.list.length ? ' — ' + st.list.map((e) => `${e.name}${e.line ? ' (' + e.line + ')' : ''} [${DOW_S[dow(e.d)]}]`).join('; ') : ''}`; break;
          case 'milestone': line += st.val ? `DONE ${fmtShort(st.doneOn)}${mark}` : `OPEN${it.deadline ? ` (deadline ${fmtShort(it.deadline)})` : ''}${mark}`; break;
          case 'money': line += st.list.length ? `${st.list.length} ${st.list.length === 1 ? "entry" : "entries"}${mark}, net ${st.text}` : `no entries${mark}`; break;
        }
        L.push(line);
      });
    });
    L.push(''); L.push(`Targets hit: ${hits}/${total}`);

    L.push(''); L.push('== MILESTONES (next 1–3 months) ==');
    S.plan.themes.forEach((t) => {
      itemsFor(S, t.id, 'mid', ws).forEach((it) => {
        const st = midStat(S, it, we); const att = attention(S, it, we);
        let s = `- [${t.short}] ${it.name}: `;
        if (it.type === 'consistency') s += `${st.text}${st.done ? ' DONE' : ''}`;
        else if (it.type === 'counter') s += st.text;
        else if (it.checklist) { const m = S.ms[it.id] || {}; s += `${st.text} — done: ${it.checklist.filter((_, i) => (m.checks || {})[i]).join(', ') || 'none'}`; }
        else s += st.done ? `DONE ${fmtShort(st.doneOn)}` : 'OPEN';
        if (it.deadline && !st.done) s += ` (deadline ${fmtShort(it.deadline)})`;
        if (att) s += ` ◆ ${att}`;
        const n = Object.entries(S.notes[it.id] || {}).filter(([d]) => days.includes(d));
        if (n.length) s += ` — notes: ${n.map(([d, x]) => `[${DOW_S[dow(d)]}] ${x}`).join(' ')}`;
        L.push(s);
      });
    });

    const money = S.plan.items.filter((i) => i.type === 'money' && activeIn(i, ws));
    money.forEach((it) => {
      const es = (S.entries[it.id] || []).filter((e) => days.includes(e.d)); if (!es.length) return;
      L.push(''); L.push('== MONEY ==');
      const by = {}; es.forEach((e) => { const b = by[e.biz || 'Other'] = by[e.biz || 'Other'] || { in: 0, out: 0 }; b[e.dir] += e.amt; });
      Object.entries(by).forEach(([b, v]) => L.push(`${b}: in £${v.in} · out £${v.out} · net ${v.in - v.out >= 0 ? '+' : '−'}£${Math.abs(v.in - v.out)}`));
      es.forEach((e) => L.push(`  ${DOW_S[dow(e.d)]} ${e.dir === 'in' ? '+' : '−'}£${e.amt} ${e.what || ''} (${e.biz || 'Other'})`));
    });

    const bl = backlogDue(S, ws);
    if (bl.length) { L.push(''); L.push('== BACKLOG DUE THIS WEEK =='); bl.forEach((b) => L.push(`- ${b.name} (${b.theme}, revisit ${fmtShort(b.revisit)}) — ${b.why}`)); }

    const evs = []; days.forEach((d) => eventsOn(S, d).filter((e) => e.kind === 'event').forEach((e) => evs.push(`- ${fmtDay(d)}${e.allDay ? '' : ' ' + (e.startTime || '')}: ${e.title}${e.location ? ' @ ' + e.location : ''}${e.note ? ' — ' + e.note : ''}`)));
    if (evs.length) { L.push(''); L.push('== CALENDAR =='); evs.forEach((x) => L.push(x)); }

    const notes = [];
    days.forEach((d) => S.plan.items.filter((i) => i.section === 'week').forEach((it) => { const n = (S.notes[it.id] || {})[d]; if (n) notes.push(`- ${fmtDay(d)} · ${it.name}: ${n}`); }));
    if (notes.length) { L.push(''); L.push('== DAILY NOTES =='); notes.forEach((x) => L.push(x)); }

    const js = S.journal.filter((j) => j.ts.slice(0, 10) >= ws && j.ts.slice(0, 10) <= we).sort((a, b) => a.ts.localeCompare(b.ts));
    L.push(''); L.push('== JOURNAL ==');
    if (!js.length) L.push('(no entries)');
    js.forEach((j) => L.push(`${fmtDay(j.ts.slice(0, 10))} ${j.ts.slice(11, 16)}${j.theme ? ' [' + (themeById(S, j.theme) || {}).name + ']' : ''}\n${j.text}\n`));
    return L.join('\n').replace(/\n{3,}/g, '\n\n').trim() + '\n';
  }

  // ───────── plan updates (written by Claude after the review) ─────────
  const MARKER = 'AMAN-PLAN-UPDATE';
  function parsePlanUpdate(S, text, t) {
    t = t || today();
    const i = text.indexOf(MARKER); if (i < 0) return { error: `This doesn’t look like a plan update. It should start with ${MARKER}.` };
    const body = text.slice(i + MARKER.length); const a = body.indexOf('{'); const b = body.lastIndexOf('}');
    let u; try { u = JSON.parse(body.slice(a, b + 1)); } catch (e) { return { error: 'The plan update is incomplete or garbled. Copy the whole block again from the chat.' }; }
    const summary = []; const VALID = ['tick', 'session', 'number', 'sleep', 'oneliner', 'yesno', 'list', 'money', 'milestone', 'derived', 'consistency', 'counter'];
    if (u.themes) {
      if (!Array.isArray(u.themes) || !u.themes.every((x) => x.id && x.name)) return { error: 'The themes list is broken. Copy the whole block again.' };
      summary.push(`Themes: ${u.themes.map((x) => x.name).join(', ')}`);
    } else if (!S.plan.themes.length) return { error: 'This phone has no plan yet. Paste your full setup block first.' };
    const themeList = u.themes || S.plan.themes; const themes = themeList.map((x) => x.id);
    const tname = (id) => (themeList.find((x) => x.id === id) || {}).name || id;
    for (const it of u.add || []) {
      if (!it.id || !it.name || !VALID.includes(it.type) || !Array.isArray(it.themes) || !it.themes.every((x) => themes.includes(x))) return { error: `Item "${it.name || it.id}" is missing an id, name, valid type or theme.` };
      if (itemById(S, it.id) && !itemById(S, it.id).archived) return { error: `An item with id "${it.id}" already exists.` };
      summary.push(`Add: ${it.name} (${it.themes.map(tname).join(' + ')})`);
    }
    for (const ch of u.update || []) { const it = itemById(S, ch.id); if (!it) return { error: `No item with id "${ch.id}".` }; summary.push(`Change: ${it.name} → ${Object.keys(ch).filter((k) => k !== 'id').map((k) => `${k} ${JSON.stringify(ch[k])}`).join(', ')}`); }
    for (const id of u.remove || []) { const it = itemById(S, id); if (!it) return { error: `No item with id "${id}".` }; summary.push(`Remove: ${it.name} (history kept)`); }
    if (u.boss !== undefined) { if (u.boss && !itemById(S, u.boss) && !(u.add || []).some((x) => x.id === u.boss)) return { error: `Boss item "${u.boss}" doesn’t exist.` }; summary.push(u.boss ? `Boss of the week: ${(itemById(S, u.boss) || (u.add || []).find((x) => x.id === u.boss)).name}` : 'No boss this week'); }
    if (summary.length > 14) { const n = summary.filter((x) => x.startsWith('Add: ')).length; const rest = summary.filter((x) => !x.startsWith('Add: ')); summary.length = 0; summary.push(...rest, `Add ${n} items`); }
    if (u.backlog) summary.push(`Backlog replaced (${u.backlog.length} items)`);
    if (u.longTerm) summary.push(`Long-term goals updated for ${Object.keys(u.longTerm).length} theme(s)`);
    if (!summary.length) return { error: 'The plan update has no changes in it.' };
    const apply = () => {
      const ws = weekStart(t);
      if (u.themes) S.plan.themes = u.themes;
      (u.add || []).forEach((it) => { const old = itemById(S, it.id); if (old) S.plan.items.splice(S.plan.items.indexOf(old), 1); S.plan.items.push({ ...it, added: t }); });
      (u.update || []).forEach((ch) => Object.assign(itemById(S, ch.id), ch));
      (u.remove || []).forEach((id) => { itemById(S, id).archived = ws; });
      if (u.boss !== undefined) { if (u.boss) S.bossHistory[ws] = u.boss; else delete S.bossHistory[ws]; }
      if (u.backlog) S.plan.backlog = u.backlog;
      if (u.longTerm) Object.assign(S.plan.longTerm, u.longTerm);
    };
    return { summary, apply };
  }

  const API = {
    pad, ymd, parse, addDays, diffDays, today, weekStart, weekDays, dow, fmtDay, fmtShort, fmtWeek, DOW, DOW_S, MON, hm,
    freshState, itemById, themeById, activeIn, itemsFor, dayVal, isLogged, sleepHours, weekStat, latestEntry, midStat,
    P, themeFinished, bossDone, weekPoints, totalPoints, lastTouched, attention, themeAttention, themeDailyPending, backlogDue,
    occursOn, eventsOn, exportText, parsePlanUpdate, MARKER, DAILY_TYPES, ENTRY_TYPES,
  };
  if (typeof module !== 'undefined') module.exports = API; else root.L = API;
})(this);
