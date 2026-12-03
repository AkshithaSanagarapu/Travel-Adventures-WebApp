// Allowed choices shared by the server and form templates.
const options = { accommodation: ['auto', 'budget', 'mid-range', '4-star', '5-star', 'Airbnb / vacation rental'], transport: ['auto', 'public transit', 'rental car', 'taxi / rideshare', 'private driver', 'walking + transit'], diet: ['no preference', 'vegetarian', 'vegan', 'halal', 'non-vegetarian'], dining: ['auto', 'mixed', 'street food', 'casual dining', 'fine dining', 'self-cooking'], pace: ['balanced', 'relaxed', 'packed'], rest: ['auto', 'yes', 'no'], restMinutes: ['30', '60', '120', '180'], start: ['07:00', '08:00', '09:00', '10:00', '11:00'] };
// Normalize submitted settings and bound custom cost values.
function preferences(p = {}) { const r = Object.fromEntries(Object.entries(options).map(([k, v]) => [k, v.includes(String(p[k])) ? String(p[k]) : (k === 'start' ? '09:00' : k === 'restMinutes' ? '120' : v[0])])); for (const k of ['departure', 'returnDate'])
    r[k] = /^\d{4}-\d{2}-\d{2}$/.test(p[k] || '') ? p[k] : ''; for (const k of ['hotel', 'hotelArea', 'rentalProvider', 'pickup', 'vehicle', 'arrival', 'flightDeparture', 'checkIn', 'checkOut'])
    r[k] = String(p[k] || '').trim().slice(0, 120); for (const k of ['nightlyCost', 'rentalDaily', 'reserve'])
    r[k] = Math.max(0, Math.min(100000, Number(p[k]) || 0)); r.checklist = [p.checklist || []].flat().filter(x => /^\d$/.test(x)); r.interests = [p.interests || []].flat().filter(x => ['nature', 'food', 'beach', 'culture', 'adventure'].includes(x)); return r; }
// Convert stored option values into readable interface labels.
function label(k, v) { if (v === 'auto')
    return 'Recommend for me'; if (v === 'mixed')
    return 'Mixed dining (All styles)'; if (k === 'restMinutes')
    return Number(v) < 60 ? v + ' minutes' : Number(v) / 60 + ' hour' + (Number(v) > 60 ? 's' : ''); if (k === 'start')
    return (Number(v.slice(0, 2)) % 12 || 12) + ':' + v.slice(3) + ' AM'; if (v === '5-star')
    return '5-Star Hotels & Luxury Resorts'; return v.charAt(0).toUpperCase() + v.slice(1); }
module.exports = { options, preferences, label };
