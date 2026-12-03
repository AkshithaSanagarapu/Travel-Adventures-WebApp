// Shared schedule helpers used by both the browser and server.
(function (root) {
    const parseTime = s => { const m = /^(\d{2}):(\d{2})$/.exec(s); return m && +m[1] < 24 && +m[2] < 60 ? +m[1] * 60 + +m[2] : NaN; };
    const fmt = n => String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0');
    // Convert saved itinerary text into editable activity objects.
    function parse(text) { const lines = text.replace(/\r\n?/g, '\n').split('\n'); const area = lines.shift(); return { area, items: lines.filter(Boolean).map(l => { const m = /^(\d\d:\d\d)–(\d\d:\d\d) \| (.*)$/.exec(l); return m ? { start: parseTime(m[1]), duration: parseTime(m[2]) - parseTime(m[1]), name: m[3], locked: false } : { start: 540, duration: 60, name: l, locked: false }; }) }; }
    // Shift unlocked activities while preserving locked start times.
    function recalc(items, start = items[0]?.start ?? 540) { let cursor = start; return items.map(x => { const t = x.locked ? x.start : cursor; cursor = t + x.duration; return { ...x, start: t }; }); }
    // Detect invalid durations, times and overlapping activities.
    function errors(items) { return items.flatMap((x, i) => !x.name.trim() || !Number.isInteger(x.start) || !Number.isInteger(x.duration) || x.duration < 1 || x.start < 0 || x.start + x.duration >= 1440 || i && x.start < items[i - 1].start + items[i - 1].duration ? ['Check activity ' + (i + 1) + ' for invalid time or overlap.'] : []); }
    // Convert edited activities back into the stored itinerary format.
    function serialize(day) { return [day.area, ...day.items.map(x => fmt(x.start) + '–' + fmt(x.start + x.duration) + ' | ' + x.name)].join('\n'); }
    const api = { parseTime, fmt, parse, recalc, errors, serialize };
    if (typeof module !== 'undefined')
        module.exports = api;
    else
        root.Schedule = api;
})(globalThis);
