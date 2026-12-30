// Reads an iCalendar (.ics) feed and lists what happens on each day.
// Handles all-day and timed events, UTC times, daily/weekly/monthly/yearly repeats,
// skipped dates (EXDATE) and moved single occurrences (RECURRENCE-ID).
// Times with a TZID are read as this device's local time.

const DAY = 86400000;
const WD = { SU: 0, MO: 1, TU: 2, WE: 3, TH: 4, FR: 5, SA: 6 };

function unfold(text) {
  return text.replace(/\r\n?/g, '\n').replace(/\n[ \t]/g, '').split('\n');
}

function unescape(v) {
  return v.replace(/\\n/gi, ' ').replace(/\\([,;\\])/g, '$1').trim();
}

// "20261231", "20261231T090000", "20261231T090000Z" -> { d: Date, allDay }
function parseDate(v, params) {
  const m = /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})?(Z)?)?/.exec(v || '');
  if (!m) return null;
  const [, y, mo, d, h, mi, s, z] = m;
  if (!h || /VALUE=DATE(?!-)/i.test(params)) return { d: new Date(+y, mo - 1, +d), allDay: true };
  const t = z ? new Date(Date.UTC(+y, mo - 1, +d, +h, +mi, +(s || 0))) : new Date(+y, mo - 1, +d, +h, +mi, +(s || 0));
  return { d: t, allDay: false };
}

export function parseICS(text) {
  const events = [];
  let ev = null;
  for (const line of unfold(String(text || ''))) {
    if (line === 'BEGIN:VEVENT') { ev = { exdates: [] }; continue; }
    if (line === 'END:VEVENT') { if (ev?.start && ev.status !== 'CANCELLED') events.push(ev); ev = null; continue; }
    if (!ev) continue;
    const i = line.indexOf(':'); if (i < 0) continue;
    const head = line.slice(0, i), val = line.slice(i + 1);
    const [name, ...ps] = head.split(';'); const params = ps.join(';');
    switch (name.toUpperCase()) {
      case 'UID': ev.uid = val; break;
      case 'SUMMARY': ev.title = unescape(val); break;
      case 'LOCATION': ev.where = unescape(val); break;
      case 'STATUS': ev.status = val.toUpperCase(); break;
      case 'DTSTART': { const p = parseDate(val, params); if (p) { ev.start = p.d; ev.allDay = p.allDay; } break; }
      case 'DTEND': { const p = parseDate(val, params); if (p) ev.end = p.d; break; }
      case 'RRULE': ev.rrule = Object.fromEntries(val.split(';').map((kv) => kv.split('='))); break;
      case 'EXDATE': val.split(',').forEach((x) => { const p = parseDate(x, params); if (p) ev.exdates.push(+p.d); }); break;
      case 'RECURRENCE-ID': { const p = parseDate(val, params); if (p) ev.recurId = +p.d; break; }
    }
  }
  return events;
}

const sod = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

// Every start date of event e that could fall in [from, to).
function starts(e, from, to) {
  const r = e.rrule;
  if (!r) return [e.start];
  const freq = r.FREQ, step = Math.max(1, +r.INTERVAL || 1);
  const until = r.UNTIL ? parseDate(r.UNTIL, '')?.d : null;
  const count = r.COUNT ? +r.COUNT : Infinity;
  const out = [];
  let n = 0;
  const push = (d) => {
    if (n >= count || (until && d > until)) return false;
    n++;
    if (d < to && !e.exdates.includes(+d)) out.push(d);
    return d < to;
  };
  const s = e.start, h = s.getHours(), mi = s.getMinutes();
  const at = (y, m, d) => new Date(y, m, d, h, mi);
  // Without COUNT, jump close to the window instead of walking from the first date.
  const per = { DAILY: 1, WEEKLY: 7, MONTHLY: 31, YEARLY: 366 }[freq] || 1;
  const k0 = count === Infinity ? Math.max(0, Math.floor((from - s) / (per * step * DAY)) - 2) : 0;
  for (let k = k0; k < k0 + 3000; k++) {
    if (freq === 'DAILY') { if (!push(at(s.getFullYear(), s.getMonth(), s.getDate() + k * step))) break; }
    else if (freq === 'WEEKLY') {
      const days = r.BYDAY ? r.BYDAY.split(',').map((x) => WD[x.slice(-2)]).filter((x) => x != null).sort() : [s.getDay()];
      const wk = at(s.getFullYear(), s.getMonth(), s.getDate() - s.getDay() + k * 7 * step); // Sunday of that week
      let go = true;
      for (const wd of days) {
        const d = at(wk.getFullYear(), wk.getMonth(), wk.getDate() + wd);
        if (d < s) continue;
        if (!push(d)) { go = false; break; }
      }
      if (!go) break;
    }
    else if (freq === 'MONTHLY') { const d = at(s.getFullYear(), s.getMonth() + k * step, s.getDate()); if (d.getDate() !== s.getDate()) continue; if (!push(d)) break; }
    else if (freq === 'YEARLY') { const d = at(s.getFullYear() + k * step, s.getMonth(), s.getDate()); if (d.getDate() !== s.getDate()) continue; if (!push(d)) break; }
    else { push(s); break; }
  }
  return out.filter((d) => d < to && +d + (e.end ? e.end - e.start : 0) >= +from - DAY);
}

// Occurrences between from and to (Dates), as { title, where, start, end, allDay }, sorted.
export function occurrences(events, from, to) {
  const moved = new Map();
  events.filter((e) => e.recurId != null).forEach((e) => moved.set(`${e.uid}|${e.recurId}`, e));
  const out = [];
  for (const e of events) {
    if (e.recurId != null) { if (e.start < to && e.start >= from - DAY) out.push(e); continue; }
    const len = e.end ? e.end - e.start : (e.allDay ? DAY : 0);
    for (const d of starts(e, from, to)) {
      if (moved.has(`${e.uid}|${+d}`)) continue;
      out.push({ ...e, start: d, end: new Date(+d + len) });
    }
  }
  return out.map((e) => ({ title: e.title || 'Busy', where: e.where || '', start: e.start, end: e.end || e.start, allDay: !!e.allDay }))
    .sort((a, b) => (b.allDay - a.allDay) || (a.start - b.start));
}

// Does occurrence o touch day d (a local midnight Date)?
export function onDate(o, d) {
  const a = +sod(d), b = a + DAY;
  const end = o.allDay ? +o.end : Math.max(+o.end, +o.start + 1);
  return +o.start < b && end > a;
}
