require('dotenv').config();
const express = require('express'), session = require('express-session'), mysql = require('mysql2/promise'), bcrypt = require('bcryptjs'), crypto = require('crypto');
const { destinations, match } = require('./destinations');
const { timeline, breakdown } = require('./planner');
const { group, total } = require('./group');
const { preferences, options } = require('./preferences');
// Configure shared view data and the MySQL connection pool.
const app = express();
app.locals.guides = require('./guide').guides;
app.locals.checklist = require('./guide').checklist;
app.locals.options = options;
app.locals.preferenceLabel = require("./preferences").label;
app.locals.preferences = preferences;
app.locals.breakdown = breakdown;
const db = mysql.createPool({ host: process.env.DB_HOST || 'localhost', user: process.env.DB_USER || 'root', password: process.env.DB_PASSWORD || '', database: process.env.DB_NAME || 'travel_final' });
app.set('view engine', 'ejs');
app.use(express.static('public'));
app.use(express.urlencoded({ extended: false, limit: '256kb' }));
// Keep the signed-in user in a server-side session.
app.use(session({ secret: process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex'), resave: false, saveUninitialized: false, cookie: { httpOnly: true, sameSite: 'lax', maxAge: 86400000 } }));
// Expose session data to templates and validate POST form tokens.
app.use((req, res, next) => { req.session.csrf ||= crypto.randomBytes(24).toString('hex'); res.locals.user = req.session.user; res.locals.path = req.path; res.locals.prefs = req.session.prefs || {}; res.locals.csrf = req.session.csrf; res.locals.error = ''; if (req.method === 'POST' && req.body._csrf !== req.session.csrf)
    return res.status(403).send('Invalid form token. Reload and try again.'); next(); });
// Forward asynchronous errors to Express and redirect unauthenticated visitors.
const route = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const auth = (req, res, next) => req.session.user ? next() : res.redirect('/login');
const render = (res, page, data = {}) => res.render('layout', { page, ...data });
app.get('/', (q, s) => render(s, 'home'));
for (const page of ['about', 'tips'])
    app.get('/' + page, (q, s) => render(s, page));
for (const page of ['login', 'register'])
    app.get('/' + page, (q, s) => render(s, page));
// Validate registration input and hash passwords before storing them.
app.post('/register', route(async (q, s) => { const { name, email, password } = q.body; if (!name?.trim() || name.length > 100 || !/^\S+@\S+\.\S+$/.test(email || '') || email.length > 254 || !password || password.length < 8 || password.length > 72)
    return render(s, 'register', { error: 'Enter a valid name, email and 8–72 character password.' }); try {
    await db.execute('INSERT INTO users(name,email,password) VALUES(?,?,?)', [name.trim(), email.toLowerCase(), await bcrypt.hash(password, 12)]);
}
catch (e) {
    if (e.code === 'ER_DUP_ENTRY')
        return render(s, 'register', { error: 'Email already registered.' });
    throw e;
} s.redirect('/login'); }));
// Verify credentials and regenerate the session after successful login.
app.post('/login', route(async (q, s) => { const [rows] = await db.execute('SELECT * FROM users WHERE email=?', [String(q.body.email || '').toLowerCase()]); const u = rows[0]; if (!u || !await bcrypt.compare(String(q.body.password || ''), u.password))
    return render(s, 'login', { error: 'Invalid email or password.' }); q.session.regenerate(e => { if (e)
    return s.status(500).send('Session error'); q.session.user = { id: u.id, name: u.name }; s.redirect('/discover'); }); }));
app.post('/logout', (q, s) => q.session.destroy(() => { s.clearCookie('connect.sid'); s.redirect('/'); }));
// Require authentication for discovery, saved trips and favorites.
app.use(['/discover', '/destination', '/trips', '/favorites'], auth);
// Reuse the discovery preferences stored in the current session.
app.get('/discover', (q, s) => render(s, 'discover', { results: q.session.prefs ? match(q.session.prefs) : null }));
app.post('/discover', (q, s) => { const p = { ...q.body, days: Number(q.body.days), budget: Number(q.body.budget) }; if (!Number.isInteger(p.days) || p.days < 1 || p.days > 30 || !Number.isFinite(p.budget) || p.budget <= 0)
    return render(s, 'discover', { results: null, error: 'Enter a positive budget and 1–30 days.' }); const g = group(p); if (!g)
    return render(s, 'discover', { results: null, error: 'Enter valid traveler counts and child ages.' }); Object.assign(p, g); delete p._csrf; q.session.prefs = p; render(s, 'discover', { results: match(p), prefs: p }); });
app.get('/destination/:name', (q, s) => { const d = destinations.find(x => x.name === q.params.name); if (!d)
    return s.sendStatus(404); render(s, 'destination', { d }); });
// Scope saved destinations to the current user.
app.get('/favorites', route(async (q, s) => { const [items] = await db.execute('SELECT destination FROM favorites WHERE user_id=?', [q.session.user.id]); render(s, 'favorites', { items }); }));
app.post('/favorites', route(async (q, s) => { if (!destinations.some(d => d.name === q.body.destination))
    return s.sendStatus(400); await db.execute('INSERT IGNORE INTO favorites VALUES(?,?)', [q.session.user.id, q.body.destination]); s.redirect('/favorites'); }));
app.post('/favorites/remove', route(async (q, s) => { await db.execute('DELETE FROM favorites WHERE user_id=? AND destination=?', [q.session.user.id, q.body.destination]); s.redirect('/favorites'); }));
// List only trips owned by the signed-in user.
app.get('/trips', route(async (q, s) => { const [items] = await db.execute('SELECT * FROM trips WHERE user_id=? ORDER BY id DESC', [q.session.user.id]); render(s, 'trips', { items }); }));
app.get('/trips/new', (q, s) => { const d = destinations.find(x => x.name === q.query.destination) || destinations[0]; render(s, 'edit', { trip: { ...group(q.session.prefs), settings: preferences(q.session.prefs), title: d.name + ' adventure', destination: d.name, days: q.session.prefs?.days || 3, budget: q.session.prefs?.budget || d.cost * 3, plan: timeline(d, q.session.prefs?.days || 3, q.session.prefs) }, action: '/trips' }); });
// Check trip ownership and normalize JSON fields returned by MySQL.
const getTrip = async (q) => { const [r] = await db.execute('SELECT * FROM trips WHERE id=? AND user_id=?', [q.params.id, q.session.user.id]); const t = r[0]; if (t) {
    t.settings = typeof t.settings === 'string' ? JSON.parse(t.settings) : t.settings || {};
    t.ages = typeof t.ages === 'string' ? JSON.parse(t.ages) : t.ages || [];
} if (t && typeof t.plan === 'string')
    t.plan = JSON.parse(t.plan); return t; };
app.get('/api/destinations', (q, s) => s.json(destinations.map(d => ({ name: d.name, guide: app.locals.guides[d.name] }))));
// Generate a preview using validated destination and traveler inputs.
app.get('/trips/suggest', (q, s) => { const d = destinations.find(x => x.name === q.query.destination); const days = Number(q.query.days); if (!d || !Number.isInteger(days) || days < 1 || days > 30)
    return s.sendStatus(400); const g = group(q.query); if (!g)
    return s.sendStatus(400); s.json({ plan: timeline(d, days, { ...q.session.prefs, ...preferences({ ...q.session.prefs, ...q.query }), ...g }, Math.max(0, Number(q.query.variant) || 0) % d.attractions.length), estimate: total(d, days, { ...g, ...preferences(q.query) }), breakdown: breakdown(d, days, { ...g, ...preferences(q.query) }), attractions: d.attractions }); });
app.get('/trips/:id', route(async (q, s) => { const trip = await getTrip(q); if (!trip)
    return s.sendStatus(404); render(s, 'trip', { trip }); }));
app.get('/trips/:id/edit', route(async (q, s) => { const trip = await getTrip(q); if (!trip)
    return s.sendStatus(404); render(s, 'edit', { trip, action: `/trips/${trip.id}/edit` }); }));
// Validate submitted trip fields and normalize browser line endings before saving.
function values(b) { const days = Number(b.days), budget = Number(b.budget), title = String(b.title || '').trim(), destination = b.destination; const plan = Array.from({ length: Math.min(30, Math.max(0, days || 0)) }, (_, i) => String(b['day' + i] || '').replace(/\r\n?/g, '\n').trim()); if (!title || title.length > 150 || !destinations.some(d => d.name === destination) || !Number.isInteger(days) || days < 1 || days > 30 || !Number.isFinite(budget) || budget <= 0 || budget > 99999999 || plan.some(x => !x || x.length > 2000 || (x.includes(' | ') && require('./public/schedule').errors(require('./public/schedule').parse(x).items).length)))
    return null; const g = group(b); if (!g)
    return null; return [title, destination, days, budget, JSON.stringify(plan), g.adults, g.children, JSON.stringify(g.ages), JSON.stringify(preferences(b))]; }
// Create a trip and redirect to its saved detail page.
app.post('/trips', route(async (q, s) => { const v = values(q.body); if (!v)
    return s.status(400).send('Invalid trip. Go back and complete all fields.'); const [r] = await db.execute('INSERT INTO trips(title,destination,days,budget,plan,adults,children,ages,settings,user_id) VALUES(?,?,?,?,?,?,?,?,?,?)', [...v, q.session.user.id]); s.redirect('/trips/' + r.insertId); }));
// Update only a trip belonging to the current user.
app.post('/trips/:id/edit', route(async (q, s) => { if (!await getTrip(q))
    return s.sendStatus(404); const v = values(q.body); if (!v)
    return s.status(400).send('Invalid trip. Go back and complete all fields.'); await db.execute('UPDATE trips SET title=?,destination=?,days=?,budget=?,plan=?,adults=?,children=?,ages=?,settings=? WHERE id=? AND user_id=?', [...v, q.params.id, q.session.user.id]); s.redirect('/trips/' + q.params.id); }));
// Delete only a trip belonging to the current user.
app.post('/trips/:id/delete', route(async (q, s) => { await db.execute('DELETE FROM trips WHERE id=? AND user_id=?', [q.params.id, q.session.user.id]); s.redirect('/trips'); }));
app.use((q, s) => s.status(404).send('Page not found'));
app.use((e, q, s, n) => { console.error(e.message); s.status(500).send('Something went wrong. Check server logs and database settings.'); });
app.locals.total = total;
app.locals.destinations = destinations;
app.locals.photo = name => '/images/' + name.split(',')[0].toLowerCase().replace(/ /g, '-') + '.jpg';
// Add missing trip columns for older local databases before starting the server.
async function start() { for (const [name, def] of [['adults', 'INT NOT NULL DEFAULT 1'], ['children', 'INT NOT NULL DEFAULT 0'], ['ages', 'JSON NULL'], ['settings', 'JSON NULL']]) {
    const [r] = await db.query('SHOW COLUMNS FROM trips LIKE ?', [name]);
    if (!r.length)
        await db.query('ALTER TABLE trips ADD COLUMN ' + name + ' ' + def);
} app.listen(process.env.PORT || 3000, () => console.log('Travel Adventures ready')); }
start().catch(e => { console.error(e.message); process.exit(1); });
