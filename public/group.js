// Update child age inputs when the traveler count changes.
(() => { const c = document.querySelector('[name=children]'), a = document.querySelector('#child-ages'), h = document.querySelector('[name=ages]'); let ages = JSON.parse(a.dataset.ages); function sync() { h.value = JSON.stringify([...a.querySelectorAll('select')].map(s => Number(s.value))); } function draw() { const n = Number(c.value); if (!Number.isInteger(n) || n < 0 || n > 6)
    return; a.replaceChildren(); for (let i = 0; i < n; i++) {
    const l = document.createElement('label'), s = document.createElement('select');
    l.textContent = 'Child ' + (i + 1) + ' age';
    for (let j = 0; j < 18; j++)
        s.add(new Option(j === 0 ? 'Under 1 year' : j === 1 ? '1 year' : j + ' years', j));
    s.value = ages[i] ?? 5;
    s.onchange = () => { sync(); ages = JSON.parse(h.value); h.dispatchEvent(new Event('change')); };
    l.append(s);
    a.append(l);
} sync(); } c.addEventListener('change', () => { ages = JSON.parse(h.value); draw(); h.dispatchEvent(new Event('change')); }); draw(); })();
