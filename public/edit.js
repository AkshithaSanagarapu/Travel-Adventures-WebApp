// Manage itinerary editing, activity controls and generated previews.
const settings = () => Object.fromEntries([...document.querySelectorAll("[name=accommodation], [name=transport], [name=diet], [name=dining], [name=pace], [name=rest], [name=restMinutes], [name=start], [name=departure], [name=returnDate], .logistics-grid input, .wizard-stage input[name]:not([type=checkbox]):not([type=hidden])")].map(x => [x.name, x.value]));
const days = document.querySelector('#days'), plan = document.querySelector('#plan'), dest = document.querySelector('[name=destination]'), budget = document.querySelector('[name=budget]');
let variant = 0, request = 0;
async function update(replace = false) { const n = Number(days.value); if (!Number.isInteger(n) || n < 1 || n > 30)
    return; const old = [...plan.querySelectorAll('textarea')].map(t => t.value), id = ++request; try {
    const r = await fetch('/trips/suggest?' + new URLSearchParams({ ...settings(), destination: dest.value, days: n, adults: document.querySelector("[name=adults]").value, children: document.querySelector("[name=children]").value, ages: document.querySelector("[name=ages]").value, variant }));
    if (!r.ok)
        throw Error();
    const data = await r.json();
    if (id !== request)
        return;
    document.querySelector('#estimate').textContent = `Estimated local spending: $${data.estimate} · Budget difference: $${(Number(budget.value) - data.estimate).toFixed(2)} (illustrative, excludes flights)`;
    document.querySelector("#breakdown").textContent = Object.entries(data.breakdown).map(([k, v]) => k[0].toUpperCase() + k.slice(1) + ": $" + v).join(" · ");
    const diff = Number(budget.value) - data.estimate;
    const e = document.querySelector('#estimate');
    e.className = diff < 0 ? 'over' : 'under';
    e.textContent = `Estimated local spending: $${data.estimate} · ${diff < 0 ? 'Shortfall' : 'Remaining'}: $${Math.abs(diff).toFixed(2)}` + (diff < 0 ? ' — Try budget accommodation, public transit or casual dining.' : '');
    const bar = document.querySelector('#budgetbar');
    bar.replaceChildren();
    Object.entries(data.breakdown).forEach(([k, v], i) => { const b = document.createElement('span'); b.style.width = (v / Math.max(data.estimate, Number(budget.value)) * 100) + '%'; b.style.background = ['#17575c', '#438b91', '#d4a45f', '#829cb3'][i]; b.title = k + ': $' + v; bar.append(b); });
    plan.replaceChildren();
    for (let i = 0; i < n; i++) {
        const l = document.createElement('details'), t = document.createElement('textarea');
        const summary = document.createElement('summary');
        summary.textContent = `Day ${i + 1}`;
        l.append(summary);
        l.open = i === 0;
        t.name = 'day' + i;
        t.required = false;
        t.maxLength = 2000;
        t.value = replace ? data.plan[i] : old[i] || data.plan[i];
        l.append(t);
        const preview = document.createElement('div');
        preview.className = 'structured';
        t.hidden = true;
        let day, history = [];
        const button = (name, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'quiet'; b.textContent = name; b.onclick = fn; return b; };
        const draw = () => { preview.replaceChildren(); const heading = document.createElement('h3'); heading.textContent = day.area; preview.append(heading); const change = fn => { history.push(JSON.stringify(day)); fn(); day.items = Schedule.recalc(day.items); t.value = Schedule.serialize(day); draw(); }; day.items.forEach((x, j) => { const row = document.createElement('div'); row.className = 'activity-row'; const name = document.createElement('input'); name.value = x.name; name.setAttribute('aria-label', 'Activity'); name.onchange = () => change(() => x.name = name.value); const time = document.createElement('input'); time.type = 'time'; time.value = Schedule.fmt(x.start); time.setAttribute('aria-label', 'Start time'); time.onchange = () => change(() => { x.start = Schedule.parseTime(time.value); x.locked = true; }); const duration = document.createElement('input'); duration.type = 'number'; duration.min = 1; duration.max = 720; duration.value = x.duration; duration.setAttribute('aria-label', 'Duration in minutes'); duration.onchange = () => change(() => x.duration = Number(duration.value)); const lock = button(x.locked ? 'Unlock' : 'Lock', () => change(() => x.locked = !x.locked)); const clock = m => Number.isFinite(m) ? `${Math.floor(m / 60) % 12 || 12}:${String(m % 60).padStart(2, '0')} ${m < 720 ? 'AM' : 'PM'}` : 'Invalid time'; const range = document.createElement('span'); range.className = 'activity-range'; range.textContent = clock(x.start) + ' – ' + clock(x.start + x.duration); const timing = document.createElement('div'); timing.className = 'activity-timing'; timing.append(range, time); const mins = document.createElement('div'); mins.className = 'activity-minutes'; const unit = document.createElement('span'); unit.textContent = 'min'; mins.append(duration, unit); const up = button('↑', () => change(() => { if (j)
            [day.items[j - 1], day.items[j]] = [day.items[j], day.items[j - 1]]; })); const down = button('↓', () => change(() => { if (j < day.items.length - 1)
            [day.items[j + 1], day.items[j]] = [day.items[j], day.items[j + 1]]; })); up.disabled = j === 0; down.disabled = j === day.items.length - 1; up.setAttribute('aria-label', 'Move activity up'); down.setAttribute('aria-label', 'Move activity down'); up.title = 'Move up'; down.title = 'Move down'; up.classList.add('move-arrow'); down.classList.add('move-arrow'); const controls = document.createElement('div'); controls.className = 'activity-controls'; controls.append(lock, up, down, button('Remove', () => change(() => day.items.splice(j, 1)))); row.append(timing, name, mins, controls); const read = document.createElement('div'); read.className = 'activity-read'; read.textContent = x.name; row.append(read); preview.append(row); }); const warning = document.createElement('p'); warning.className = 'over'; warning.textContent = Schedule.errors(day.items).join(' '); preview.append(warning, button('Add activity', () => change(() => day.items.push({ name: 'New activity', start: 540, duration: 60, locked: false }))), button('Undo', () => { if (history.length) {
            day = JSON.parse(history.pop());
            t.value = Schedule.serialize(day);
            draw();
        } })); t.dataset.invalid = String(!day.items.length || Schedule.errors(day.items).length > 0); };
        const show = () => { day = Schedule.parse(t.value); draw(); };
        show();
        const toggle = button("Edit day", () => { l.classList.toggle("editing"); toggle.textContent = l.classList.contains("editing") ? "Done editing" : "Edit day"; });
        l.append(toggle, preview);
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'quiet';
        b.textContent = 'Try another suggestion';
        b.onclick = async () => { b.disabled = true; try {
            const r = await fetch('/trips/suggest?' + new URLSearchParams({ ...settings(), destination: dest.value, days: n, adults: document.querySelector("[name=adults]").value, children: document.querySelector("[name=children]").value, ages: document.querySelector("[name=ages]").value, variant: ++variant }));
            if (!r.ok)
                throw Error();
            const next = await r.json();
            if (t.isConnected) {
                t.value = next.plan[i];
                show();
            }
        }
        catch {
            document.querySelector('#estimate').textContent = 'Alternative unavailable. Existing plan unchanged.';
        }
        finally {
            b.disabled = false;
        } };
        l.append(b);
        plan.append(l);
    }
}
catch {
    document.querySelector('#estimate').textContent = 'Suggestions unavailable. Your existing plan is unchanged.';
} }
document.querySelector("[name=adults]").addEventListener("change", () => update());
document.querySelector("[name=ages]").addEventListener("change", () => update());
days.addEventListener('change', () => update());
dest.addEventListener('change', () => update(true));
budget.addEventListener('change', () => update());
document.querySelector('#generate').onclick = () => { if (confirm('Replace the current plan with new suggestions?')) {
    variant++;
    update(true);
} };
document.querySelectorAll(".wizard-stage select:not([name=destination]), .logistics input:not([type=checkbox])").forEach(x => x.addEventListener("change", () => update()));
update();
document.querySelector("form.panel").addEventListener("submit", e => { if ([...plan.querySelectorAll("textarea")].some(t => t.dataset.invalid === "true")) {
    e.preventDefault();
    alert("Resolve schedule conflicts before saving.");
} });
