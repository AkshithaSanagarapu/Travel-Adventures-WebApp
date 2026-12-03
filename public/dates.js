// Synchronize travel dates with the selected trip duration.
const departure = document.querySelector('[name=departure]'), returnDate = document.querySelector('[name=returnDate]');
function dates() { if (!departure.value || !returnDate.value)
    return; const n = (Date.parse(returnDate.value) - Date.parse(departure.value)) / 86400000 + 1; returnDate.setCustomValidity(n < 1 || n > 30 ? 'Choose a trip of 1–30 days.' : ''); if (n >= 1 && n <= 30) {
    const d = document.querySelector('[name=days]');
    d.value = n;
    d.dispatchEvent(new Event('change'));
} }
departure.addEventListener('change', dates);
returnDate.addEventListener('change', dates);
