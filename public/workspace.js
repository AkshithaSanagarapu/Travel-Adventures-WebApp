// Coordinate the trip planning stages and destination guidance.
(() => { const form = document.querySelector('.planner'); if (!form)
    return; const stages = [...form.querySelectorAll('[data-stage]')], steps = [...form.querySelectorAll('[data-step]')], back = document.querySelector('#back-step'), next = document.querySelector('#next-step'); let current = 0, dirty = false; form.addEventListener("change", e => { if (e.target.closest("[data-stage]")?.dataset.stage !== "2")
    dirty = true; }); function show(i) { current = Math.max(0, Math.min(2, i)); stages.forEach((s, j) => s.hidden = j !== current); steps.forEach((b, j) => { b.classList.toggle('selected', j === current); b.setAttribute('aria-current', j === current ? 'step' : 'false'); }); back.disabled = !current; next.hidden = current === 2; if (current === 2 && dirty) {
    dirty = false;
    update(true);
} window.refreshTripMap?.(); } steps.forEach((b, i) => b.onclick = () => show(i)); back.onclick = () => show(current - 1); next.onclick = () => { const bad = [...stages[current].querySelectorAll('input,select')].find(x => !x.validity.valid); if (bad) {
    bad.reportValidity();
    return;
} show(current + 1); form.scrollIntoView({ behavior: 'smooth', block: 'start' }); }; form.addEventListener('invalid', e => { const s = e.target.closest('[data-stage]'); if (s)
    show(Number(s.dataset.stage)); }, true); for (const b of form.querySelectorAll('[data-tab]'))
    b.onclick = () => { for (const p of form.querySelectorAll('[data-pane]'))
        p.hidden = p.dataset.pane !== b.dataset.tab; for (const t of form.querySelectorAll('[data-tab]'))
        t.classList.toggle('selected', t === b); }; form.querySelector('[data-tab]').click(); for (const key of ['accommodation', 'transport', 'pace', 'dining']) {
    const select = form.elements[key], wrap = document.createElement('div');
    wrap.className = 'choice-grid';
    for (const opt of select.options) {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = opt.textContent;
        b.dataset.value = opt.value;
        b.onclick = () => { select.value = opt.value; select.dispatchEvent(new Event('change')); sync(); };
        wrap.append(b);
    }
    function sync() { for (const b of wrap.children) {
        b.classList.toggle('selected', b.dataset.value === select.value);
        b.setAttribute('aria-pressed', String(b.dataset.value === select.value));
    } }
    select.after(wrap);
    select.hidden = true;
    sync();
} async function guide() { try {
    const d = (await (await fetch('/api/destinations')).json()).find(x => x.name === form.destination.value);
    if (!d)
        return;
    const card = document.querySelector('#stay-card');
    card.replaceChildren();
    const h = document.createElement('h3');
    h.textContent = d.guide.hotel;
    const p = document.createElement('p');
    p.textContent = 'Luxury stay to explore · ' + d.guide.areas[0];
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = 'Use this hotel';
    b.onclick = () => { form.hotel.value = d.guide.hotel; form.hotelArea.value = d.guide.areas[0]; b.textContent = 'Selected ✓'; form.hotel.dispatchEvent(new Event('change')); };
    const a = document.createElement("a");
    a.className = "action-link";
    a.target = "_blank";
    a.rel = "noopener";
    a.href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(d.guide.hotel);
    a.textContent = "View property ↗";
    if (form.accommodation.value === "5-star")
        card.append(h, p, b, a);
    else {
        h.textContent = form.accommodation.value === "auto" ? "Find a stay within your budget" : form.accommodation.options[form.accommodation.selectedIndex].textContent;
        p.textContent = "Explore stays in " + d.guide.areas.join(" or ");
        a.href = form.accommodation.value.includes("Airbnb") ? "https://www.airbnb.com/s/" + encodeURIComponent(d.name) + "/homes" : "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(h.textContent + " hotels in " + d.name);
        a.textContent = "Explore stays ↗";
        card.append(h, p, a);
    }
    const r = document.querySelector('#rental-card');
    r.replaceChildren();
    const title = document.createElement('h3');
    title.textContent = 'Compare rental providers';
    r.append(title);
    for (const provider of ['SIXT', 'Hertz', 'Europcar']) {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = provider;
        b.onclick = () => { form.rentalProvider.value = provider; form.pickup.value = d.guide.airport; dirty = true; b.textContent = provider + ' ✓'; };
        r.append(b);
    }
    const note = document.createElement('p');
    note.textContent = 'Research options independently; availability is not verified.';
    r.append(note);
    r.hidden = form.transport.value !== 'rental car';
    if (r.hidden) {
        r.hidden = false;
        r.replaceChildren();
        title.textContent = 'Explore local transport';
        const a = document.createElement('a');
        a.className = 'action-link';
        a.target = '_blank';
        a.rel = 'noopener';
        a.href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent((form.transport.value === 'auto' ? 'local transportation' : form.transport.value) + ' in ' + d.name);
        a.textContent = 'Find local options ↗';
        r.append(title, a);
    }
}
catch { } } form.destination.addEventListener('change', guide); form.accommodation.addEventListener('change', guide); form.transport.addEventListener('change', guide); guide(); const plan = document.querySelector('#plan'), nav = document.querySelector('#day-nav'); function days() { const ds = [...plan.querySelectorAll('details')]; nav.replaceChildren(...ds.map((d, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Day ' + (i + 1); b.classList.toggle('selected', d.open); b.onclick = () => { ds.forEach(x => x.open = x === d); days(); window.refreshTripMap?.(); }; return b; })); ds.forEach(d => d.hidden = !d.open); } new MutationObserver(days).observe(plan, { childList: true }); plan.addEventListener('toggle', days, true); document.querySelector("#quick-generate")?.addEventListener("click", () => show(2)); show(0); })();
