const { total } = require("./group");
// Curated destination catalog with local cost and preference attributes.
const rows = [
    ['Bali, Indonesia', 65, 'warm', 'spring summer autumn', 'nature food beach culture', 'relaxed adventure', 'Ubud rice terraces|Water temple visit|Sanur beach'],
    ['Kyoto, Japan', 120, 'mild', 'spring autumn', 'culture food nature', 'relaxed cultural', 'Fushimi Inari|Arashiyama bamboo grove|Nishiki Market'],
    ['Lisbon, Portugal', 95, 'warm', 'spring summer autumn', 'culture food beach', 'relaxed cultural', 'Alfama walk|Belém monuments|Cascais coast'],
    ['Banff, Canada', 180, 'cool', 'summer autumn', 'nature adventure', 'adventure', 'Lake Louise|Johnston Canyon|Banff town'],
    ['Athens, Greece', 105, 'warm', 'spring autumn', 'culture food beach', 'cultural relaxed', 'Acropolis|Plaka|National Archaeological Museum'],
    ['Bangkok, Thailand', 55, 'warm', 'winter', 'food culture', 'cultural adventure', 'Grand Palace|Wat Pho|Chinatown food walk'],
    ['Reykjavik, Iceland', 210, 'cool', 'summer winter', 'nature adventure', 'adventure', 'Hallgrímskirkja|Golden Circle|Harbor walk'],
    ['Mexico City, Mexico', 75, 'mild', 'spring autumn winter', 'food culture', 'cultural adventure', 'Historic center|Chapultepec|Coyoacán'],
    ['Cape Town, South Africa', 95, 'warm', 'winter autumn', 'nature beach adventure food', 'adventure relaxed', 'Table Mountain|Waterfront|Kirstenbosch'],
    ['Prague, Czechia', 85, 'cool', 'spring autumn', 'culture food', 'cultural relaxed', 'Old Town|Charles Bridge|Prague Castle'],
    ['Singapore', 150, 'warm', 'spring summer autumn winter', 'food culture nature', 'cultural relaxed', 'Gardens by the Bay|Hawker center|Botanic Gardens'],
    ['Queenstown, New Zealand', 170, 'cool', 'winter spring', 'nature adventure', 'adventure', 'Lake Wakatipu|Gondola|Arrowtown'],
    ['Da Nang, Vietnam', 50, 'warm', 'spring summer', 'beach food culture', 'relaxed adventure', 'My Khe beach|Marble Mountains|Hoi An'],
    ['Seoul, South Korea', 100, 'mild', 'spring autumn', 'food culture', 'cultural adventure', 'Gyeongbokgung|Bukchon|Gwangjang Market'],
    ['Marrakech, Morocco', 70, 'warm', 'spring autumn', 'food culture adventure', 'cultural adventure', 'Medina|Bahia Palace|Majorelle Garden']
];
const destinations = rows.map(([name, cost, weather, seasons, interests, styles, activities]) => ({ name, cost, weather, seasons: seasons.split(' '), interests: interests.split(' '), styles: styles.split(' '), activities: activities.split('|') }));
// Rank destinations using weighted budget, interests, climate, season and style matches.
function match(p) { return destinations.map(d => { const selected = Array.isArray(p.interests) ? p.interests : [p.interests].filter(Boolean); const hits = selected.filter(x => d.interests.includes(x)); const checks = [[35, total(d, p.days, p) <= p.budget, 'Estimated local spending fits budget'], [25, selected.length ? hits.length / selected.length : 1, `Interest matches: ${hits.join(', ') || 'none selected'}`], [15, d.weather === p.weather || p.weather === 'any', 'Preferred climate'], [15, d.seasons.includes(p.season), 'Recommended travel season'], [10, (p.style === 'any' || d.styles.includes(p.style) || ({ family: d.styles.includes('relaxed'), romantic: d.styles.includes('relaxed'), luxury: d.styles.includes('relaxed'), solo: true })[p.style] === true), 'Preferred travel style']]; return { ...d, score: Math.round(checks.reduce((s, [w, b]) => s + w * Number(b), 0)), reasons: checks.filter(([, b]) => b).map(([, , r]) => r), estimate: total(d, p.days, p) }; }).sort((a, b) => b.score - a.score); }
module.exports = { destinations, match };
