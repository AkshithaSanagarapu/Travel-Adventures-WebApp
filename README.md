# Travel Adventures

*Explore. Experience. Remember.*

**Student Name:** Akshitha Sainath Sanagarapu  
**Student ID:** 003027780  
**Course:** Web Programming — Final Project

## About my project

I built Travel Adventures to make the early stages of planning a vacation easier. Instead of starting with a destination that a traveler may already know, I wanted the application to help them discover places that suit their budget, interests, preferred climate and travel style. Once they choose a destination, they can create a personalized itinerary, adjust the activities and save the trip for later.

I started with my earlier Travel Adventures website and gradually turned it into a full-stack application with authentication, database storage and an interactive planning workspace. My focus was on making the experience practical without overwhelming the traveler with too many decisions at once.

## What the application does

- Register, sign in and log out using session-based authentication.
- Discover 15 international destinations using a weighted preference-matching system, with scores and explanations.
- Explore destination guides and save favorite destinations.
- Generate a daily itinerary for 1–30 days, including activities, meals and breaks.
- Customize traveler counts, child ages, accommodation, transport, dining, dates and daily pace.
- Edit activities, durations and start times; reorder activities and lock selected times.
- View embedded maps and estimated spending for accommodation, food, transport and activities, with an optional reserve.
- Use a travel preparation checklist and print or export the saved itinerary through the browser.
- Create, view, update and delete personal trips stored in MySQL.

The recommendations and costs are illustrative, not live booking quotes. Flight costs are excluded, and the application does not make hotel or transport reservations.

## Technology stack

| Layer | Technology |
| --- | --- |
| Frontend | EJS, HTML, CSS, vanilla JavaScript |
| Backend | Node.js, Express |
| Database | MySQL, mysql2 |
| Authentication | express-session, bcryptjs |
| Configuration | dotenv |
| Testing | Node.js built-in test runner, GitHub Actions |

## How it works

```mermaid
flowchart TD
    A[Browser / EJS views] --> B[Express app.js]
    B --> C[Session and form validation]
    C --> D[Destination matching and itinerary planner]
    C --> E[User-owned trip and favorite operations]
    E --> F[(MySQL)]
    D --> A
    F --> A
```

The recommendation score combines budget fit (35%), interests (25%), climate (15%), season (15%) and travel style (10%). The itinerary planner uses curated destination activities and the traveler's settings to build daily schedules. The budget calculation adjusts estimates based on group size and preferences.

I use password hashing, parameterized SQL queries, POST form tokens and session checks. Trip queries include the signed-in user's ID so one user cannot read or modify another user's trips through those routes. The default session store is intended for local coursework use, not production deployment.

## Run locally

Prerequisites: Node.js (22 recommended), npm and a running MySQL server.

```bash
git clone https://github.com/AkshithaSanagarapu/Travel-Adventures-WebApp.git
cd Travel-Adventures-WebApp
npm install
mysql -u root -p < schema.sql
cp .env.example .env
```

Update `.env` with your local MySQL credentials and a long random session secret. Keep this file private; it is excluded from Git.

```bash
npm start
```

Open http://localhost:3000, register an account and start exploring. Use `schema.sql` and `npm start` for this final version; `server.js` and `database.sql` are retained from earlier coursework and are not the final entry point or schema.

## Project structure

```text
app.js                 Express routes, authentication and database operations
destinations.js        Destination catalog and matching logic
planner.js             Daily itinerary generation
group.js               Traveler validation and budget estimates
preferences.js         Travel setting validation and labels
guide.js               Destination guides and checklist
schema.sql             Final MySQL database schema
views/                 EJS page templates
public/                CSS, browser JavaScript and images
docs/screenshots/      Application screenshots
*.test.js              Automated tests
.github/workflows/     Continuous integration
```

## Application screenshots

### Daily itinerary and map
![Daily itinerary](docs/screenshots/itinerary.jpg)

### Budget breakdown
![Budget breakdown](docs/screenshots/budget.jpg)

### Travel checklist
![Travel checklist](docs/screenshots/checklist.jpg)

### Saved trips
![Saved trips](docs/screenshots/saved-trips.jpg)

## Final project requirements

| Requirement | Implementation |
| --- | --- |
| Protected create, read and update pages (10) | Session middleware protects trip routes and redirects unauthenticated visitors to login. |
| Create (20) | Generate and save a new trip. |
| Read (20) | View saved trips and individual itinerary details. |
| Update (20) | Edit and save an existing trip. |
| Delete (20) | Remove a saved trip. |
| CSS (5) | Shared styling across the application. |
| Logout (5) | Logout control destroys the session. |

## Testing

Run the automated tests with:

```bash
npm test
```

All 15 automated tests passed, covering destination ranking, guide completeness, traveler validation, budget estimates, preference retention, itinerary generation, chronological scheduling, meal timing, browser line endings, activity duration changes, locked-time conflicts and schedule serialization. GitHub Actions runs the same test suite on pushes and pull requests.

I also manually checked registration and login, protected routes, trip creation, viewing, editing, deletion and logout in my local application.

## What I learned

This project helped me understand how frontend interactions, backend validation and database persistence work together. One of the more interesting challenges was keeping the itinerary editable while still maintaining a valid daily schedule. I also learned why it is important to check ownership on the server rather than relying only on what the interface displays.

If I continue developing this project, I would like to explore live travel data, more accurate cost estimates and production-ready session storage.

Image attributions are available in [PHOTO-CREDITS.md](PHOTO-CREDITS.md).
