// Curated destination guidance used in the discovery and planning views.
const rows = [
    ['IDR', 'Indonesian', 'Left', 'C/F', 'DPS', '112', 'Ubud;Sanur', 'Nasi goreng', 'Four Seasons Resort Bali at Sayan'],
    ['JPY', 'Japanese', 'Left', 'A/B', 'KIX', '110 / 119', 'Kyoto Station;Higashiyama', 'Yudofu', 'Hotel Granvia Kyoto'],
    ['EUR', 'Portuguese', 'Right', 'C/F', 'LIS', '112', 'Baixa;Alfama', 'Pastéis de nata', 'Four Seasons Hotel Ritz Lisbon'],
    ['CAD', 'English / French', 'Right', 'A/B', 'YYC', '911', 'Banff town;Lake Louise', 'Poutine', 'Fairmont Banff Springs'],
    ['EUR', 'Greek', 'Right', 'C/F', 'ATH', '112', 'Plaka;Syntagma', 'Spanakopita', 'Hotel Grande Bretagne'],
    ['THB', 'Thai', 'Left', 'A/B/C/O', 'BKK', '191 / 1669', 'Siam;Riverside', 'Pad Thai', 'Mandarin Oriental Bangkok'],
    ['ISK', 'Icelandic', 'Right', 'C/F', 'KEF', '112', 'City center;Waterfront', 'Skyr', 'The Reykjavik EDITION'],
    ['MXN', 'Spanish', 'Right', 'A/B', 'MEX', '911', 'Roma Norte;Polanco', 'Tacos', 'Four Seasons Hotel Mexico City'],
    ['ZAR', 'Multiple official languages', 'Left', 'C/D/M/N', 'CPT', '112 (mobile)', 'Waterfront;Sea Point', 'Bobotie', 'The Table Bay Hotel'],
    ['CZK', 'Czech', 'Right', 'C/E', 'PRG', '112', 'Old Town;Malá Strana', 'Koláče', 'Four Seasons Hotel Prague'],
    ['SGD', 'English / Malay / Mandarin / Tamil', 'Left', 'G', 'SIN', '999 / 995', 'Marina Bay;Bugis', 'Hainanese chicken rice', 'Marina Bay Sands'],
    ['NZD', 'English / Māori / NZ Sign Language', 'Left', 'I', 'ZQN', '111', 'Town center;Frankton', 'Pavlova', 'Hilton Queenstown Resort & Spa'],
    ['VND', 'Vietnamese', 'Right', 'A/C', 'DAD', '113 / 115', 'My Khe;Han River', 'Mì Quảng', 'Hyatt Regency Danang Resort and Spa'],
    ['KRW', 'Korean', 'Right', 'C/F', 'ICN', '112 / 119', 'Myeongdong;Jongno', 'Bibimbap', 'Four Seasons Hotel Seoul'],
    ['MAD', 'Arabic / Amazigh', 'Right', 'C/E', 'RAK', '19 / 15', 'Medina;Gueliz', 'Tagine', 'La Mamounia']
];
const { destinations } = require('./destinations');
const guides = Object.fromEntries(destinations.map((d, i) => { const [currency, language, driving, plug, airport, emergency, areas, food, hotel] = rows[i]; return [d.name, { currency, language, driving, plug, airport, emergency, areas: areas.split(';'), food, hotel }]; }));
// Default travel preparation checklist.
const checklist = ['Verify passport and visa requirements', 'Check official travel advisories and emergency contacts', 'Arrange travel insurance', 'Confirm accommodation and check-in', 'Arrange airport transfer', 'Check driving permit and child seat requirements', 'Arrange SIM or eSIM', 'Pack power adapter', 'Download offline maps'];
module.exports = { guides, checklist };
