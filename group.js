const { preferences } = require('./preferences');
// Validate traveler counts and require one valid age for each child.
function group(p = {}) { const adults = Number(p.adults ?? 1), children = Number(p.children ?? 0); let ages = p.ages ?? []; if (typeof ages === 'string') {
    try {
        ages = JSON.parse(ages);
    }
    catch {
        return null;
    }
} if (!Array.isArray(ages) || !Number.isInteger(adults) || adults < 1 || adults > 10 || !Number.isInteger(children) || children < 0 || children > 6 || ages.length !== children || ages.some(a => a === '' || !Number.isInteger(Number(a)) || Number(a) < 0 || Number(a) > 17))
    return null; return { adults, children, ages: ages.map(Number) }; }
// Estimate local spending using party size, child ages and selected travel preferences.
function breakdown(d, days, p = {}) { const g = group(p) || group(), t = d.cost * days, base = [Math.round(t * .45), Math.round(t * .25), Math.round(t * .15)]; const food = g.ages.reduce((s, a) => s + (a < 3 ? .25 : a < 6 ? .5 : a < 13 ? .75 : 1), g.adults), tickets = g.ages.reduce((s, a) => s + (a < 3 ? 0 : a < 13 ? .5 : 1), g.adults), n = g.adults + g.children; const q = preferences(p), a = { budget: .7, "mid-range": 1, "4-star": 1.6, "5-star": 2.6, "Airbnb / vacation rental": .85 }[q.accommodation] || 1, f = { mixed: 1.0875, "street food": .7, "casual dining": 1, "fine dining": 2, "self-cooking": .65 }[q.dining] || 1, m = { "public transit": .6, "rental car": 1.3, "taxi / rideshare": 1.5, "private driver": 1.7, "walking + transit": .45 }[q.transport] || 1; return { accommodation: q.nightlyCost ? Math.round(q.nightlyCost * Math.max(1, days - 1)) : Math.round(base[0] * Math.ceil(n / 2) * a), food: Math.round(base[1] * food * f), transport: q.rentalDaily && q.transport === 'rental car' ? Math.round(q.rentalDaily * days) : Math.round(base[2] * Math.ceil(n / 2) * m * (q.rest === 'yes' ? 1.2 : 1)), activities: Math.round((t - base.reduce((a, b) => a + b, 0)) * tickets), ...(q.reserve ? { reserve: Math.round(q.reserve) } : {}) }; }
// Sum all estimated expense categories.
const total = (d, n, p) => Object.values(breakdown(d, n, p)).reduce((a, b) => a + b, 0);
module.exports = { group, breakdown, total };
