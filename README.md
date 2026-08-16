# Playday Circle

Playday Circle is a parent-to-parent matching prototype for local daytime trips.
Parents can describe a destination, approximate area, date, time window and children's age range, then find other families making a similar plan.

The prototype deliberately enforces four product boundaries:

- Every account and conversation belongs to an adult parent.
- A child's age range is private context attached to that parent, never an account or independently browsable profile.
- Match cards show approximate areas only, and the opening-message endpoint rejects phone numbers, email addresses and street-level details.
- The product supports daytime trips only and never arranges babysitting, drop-off, overnight stays or camping.

## Run it

```bash
npm install
npm run check
npm test
npm run build
npm run dev
py tools/test_site.py --url http://127.0.0.1:4173
```

The current demo uses an in-memory repository so the matching and messaging flows work without credentials or paid infrastructure.
The repository boundary is shaped for a SQLite-backed adapter in a later step, with Cloudflare Pages or another free-tier host as the intended deployment path.
No deployment or production data collection is configured.

## Before launch

This is a product prototype, not legal or privacy advice.
Children's data, parent identity, messaging, retention and consent need review with a qualified privacy lawyer before any real users are invited.
Verify PIPEDA and any applicable provincial requirements directly with counsel.
