// Expand saved day panels for printing and restore their previous state afterward.
(() => { let states = null; window.addEventListener('beforeprint', () => { if (states)
    return; states = [...document.querySelectorAll('.saved-days details')].map(el => [el, el.open]); states.forEach(([el]) => el.open = true); }); window.addEventListener('afterprint', () => { if (!states)
    return; states.forEach(([el, open]) => el.open = open); states = null; }); })();
