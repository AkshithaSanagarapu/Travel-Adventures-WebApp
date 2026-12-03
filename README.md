# Travel Adventures

**Explore. Experience. Remember.**

A full-stack destination discovery and personalized itinerary planner built for the Web Programming final project at Georgia State University. Travel Adventures helps travelers decide where to go, plan daily activities and manage their trips without repeatedly entering the same preferences.

## Features

- Ranked recommendations across 15 curated international destinations, with explanations of preference matches.
- Session-based preference transfer from discovery to itinerary planning, with optional customization.
- Personalized day-by-day schedules, editable activity times, reordering, regeneration and conflict detection.
- Group budgeting with adult and child counts, age-based estimates, accommodation, dining, transportation and an optional emergency reserve.
- Destination guides, curated accommodation suggestions, transportation options and embedded Google Maps location searches.
- Saved destinations, travel preparation checklists and printable multi-day itineraries (browser PDF export).
- Registration, login, logout and user-specific itinerary creation, reading, updating and deletion.

## Application preview

| Itinerary and map | Budget breakdown |
| --- | --- |
| ![Itinerary](docs/screenshots/itinerary.jpg) | ![Budget](docs/screenshots/budget.jpg) |
| Travel checklist | Saved trips |
| ![Checklist](docs/screenshots/checklist.jpg) | ![Saved trips](docs/screenshots/saved-trips.jpg) |

## Technology stack

| Layer | Technologies |
| --- | --- |
| Frontend | EJS, HTML, CSS, vanilla JavaScript |
| Backend | Node.js, Express |
| Database | MySQL, mysql2 |
| Authentication | express-session, bcryptjs |
| Testing | Node.js built-in test runner, GitHub Actions workflow |
| Integrations | Google Maps embeds, browser printing |

## Architecture

```mermaid
flowchart LR
    A[Browser / EJS interface] --> B[Express routes and middleware]
    B --> C[Recommendation and planning modules]
    B --> D[(MySQL)]
    C --> B
    B --> A
    A --> E[Google Maps embeds]
```

The recommendation engine uses a weighted score: budget (35%), interests (25%), climate (15%), season (15%) and travel style (10%). Duration and group preferences affect estimated costs. The planner builds schedules from curated area-based activities and allocates time and estimated expenses. The score is rule-based, not an AI probability.

The database contains `users`, `trips` and `favorites`. Trips store the owner, title, destination, duration, budget, daily plan, traveler counts, ages and settings. Passwords are hashed using bcrypt; parameterized SQL, session authentication, ownership checks and CSRF form tokens protect application operations.

## Local setup

Prerequisites: Node.js 18+ (22 recommended), npm and MySQL 8.

```bash
npm install
mysql -u root -p < schema.sql
cp .env.example .env
```

If using Homebrew, start MySQL with `brew services start mysql` before importing the schema. Configure `.env` with your local database credentials and a strong session secret (generate one with `openssl rand -hex 32`). The default database is `travel_final`. The application can add missing traveler/settings columns to older schemas, so the database account needs the corresponding ALTER permission.

```bash
npm test
npm start
```

Open http://localhost:3000. Never commit `.env` or real credentials.

## Project structure

```text
app.js                 Express routes, sessions and database operations
destinations.js        Destination dataset and recommendation scoring
planner.js             Schedule generation and budget breakdown
group.js               Traveler validation and cost estimates
preferences.js         Preference normalization
guide.js               Destination guides and checklist definitions
views/                 EJS templates
public/                CSS, browser scripts and images
schema.sql             MySQL schema
*.test.js              Automated tests
.github/workflows/     Continuous integration configuration
```

## Testing and final project requirements

Run `npm test` to execute 15 automated tests covering recommendation scoring, destination guides, cost estimates, traveler validation, schedule generation, dinner timing, schedule editing and browser form line-ending regression. All 15 passed on the final patched source.

| Requirement | Manual demonstration |
| --- | --- |
| Protected pages (10) | Logged-out access redirects to login |
| Create (20) | Generate and save an itinerary |
| Read (20) | Open a saved itinerary from My Trips |
| Update (20) | Edit and save an existing itinerary |
| Delete (20) | Delete a trip and confirm removal |
| CSS (5) | Styled discovery, planning and saved-trip interfaces |
| Logout (5) | End session and confirm protected routes redirect |

The author manually confirmed CRUD, logout, protected routes and PDF export in the local application. Checklist settings are covered by unit tests; browser persistence has not yet been separately confirmed.

## Scope and limitations

This is a planning application, not a booking platform. Prices, travel durations and activities are illustrative; flights are excluded. Hotel suggestions are curated rather than live inventory, and map embeds are location searches rather than optimized routes. Longer trips can repeat curated activity clusters. Verify current prices, opening hours and travel requirements before traveling. The default in-memory session store is intended for local demonstration, not production deployment. See [photo credits](PHOTO-CREDITS.md) for supplied image source filenames; original image license pages have not been independently verified.

## Author

Akshitha Sainath Sanagarapu — M.S. Computer Science, Georgia State University.
