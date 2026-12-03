// Update the embedded map and external map link for selected activities.
(() => { const plan = document.querySelector('#plan'), saved = [...document.querySelectorAll('details.day')]; if (!plan && !saved.length)
    return; const host = document.createElement('section'); host.className = 'map-panel'; const title = document.createElement('h2'); title.textContent = 'Explore your route'; const note = document.createElement('p'); note.className = 'muted'; note.textContent = 'Select a scheduled place to explore its map. Map search results are not verified route estimates.'; const select = document.createElement('select'); select.setAttribute('aria-label', 'Map location'); const frame = document.createElement('iframe'); frame.title = 'Interactive destination map'; frame.loading = 'lazy'; frame.referrerPolicy = 'no-referrer'; const link = document.createElement('a'); link.target = '_blank'; link.rel = 'noopener'; link.textContent = 'Open directions / map search ↗'; host.append(title, note, select, frame, link); const slot = document.querySelector('#map-slot'); if (slot)
    slot.append(host);
else
    (plan || saved[0]).before(host); const dest = () => document.querySelector('[name=destination]')?.value || document.querySelector('.eyebrow')?.textContent.trim() || ''; function display() { const q = select.value + ', ' + dest(); frame.src = 'https://maps.google.com/maps?q=' + encodeURIComponent(q) + '&output=embed'; link.href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q); } function refresh() { const days = plan ? [...plan.querySelectorAll('details')] : saved; const day = days.find(x => x.open) || days[0]; const text = day?.querySelector('textarea')?.value || [...day?.querySelectorAll('li') || []].map(x => x.textContent).join('\n'); const places = [dest(), document.querySelector('[name=hotel]')?.value, ...(text || '').split('\n').map(x => x.replace(/^Area: /, '').replace(/^.*? \| /, '')).filter(x => x && !/^(Breakfast|Lunch|Dinner|Return|Travel|Rest|Flexible)/i.test(x))].filter(Boolean); const old = select.value; select.replaceChildren(...[...new Set(places)].map(x => new Option(x, x))); if (places.includes(old))
    select.value = old; if (select.value)
    display(); } select.onchange = display; window.refreshTripMap = refresh; let timer; const queue = () => { clearTimeout(timer); timer = setTimeout(refresh, 300); }; if (plan)
    new MutationObserver(queue).observe(plan, { childList: true, subtree: true }); document.addEventListener('toggle', e => { if (e.target.matches('#plan>details,.day') && e.target.open) {
    for (const d of (plan ? [...plan.querySelectorAll('details')] : saved))
        if (d !== e.target)
            d.open = false;
    queue();
} }, true); refresh(); })();
