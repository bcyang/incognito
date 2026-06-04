# Implementation Details (Developer Guide)

> **Archived Notes:** These are the historical technical notes and architecture decisions for the experiment. It provides context on the database schema and CLI execution flow.

This document describes the technical internals of Incognito for maintainers and developers.

## Tech Stack
- **Language:** TypeScript
- **CLI Framework:** [Commander.js](https://github.com/tj/commander.js)
- **Database/ORM:** [Prisma 7](https://www.prisma.io/) with SQLite
- **Automation:** [Playwright](https://playwright.dev/)
- **Email:** [Nodemailer](https://nodemailer.com/)

## Architecture
Incognito follows a **Research -> Strategy -> Execution** pattern.

### 1. The Database (`prisma/schema.prisma`)
We use three core models:
- `Broker`: Static data about brokers (URLs, emails, removal strategy).
- `ScanResult`: Records of PII found on specific brokers.
- `TimelineAction`: A historical log of every event (Scans, Emails sent, Forms submitted).

### 2. Prisma 7 Specifics
Prisma 7 requires an explicit **Driver Adapter** for SQLite.
- **Adapter:** `@prisma/adapter-better-sqlite3`
- **Driver:** `better-sqlite3`
- **Configuration:** The `PrismaClient` must be instantiated with the adapter in `src/index.ts`.

### 3. Removal Strategies
Strategies are defined in the `Broker` model:
- `WEB_FORM`: Uses Playwright to navigate and fill inputs. **Handling Name Collisions:** The automator must capture a `recordId` during the verification phase to ensure the correct entry is targeted for removal.
- `EMAIL_REQUEST`: Uses Nodemailer to send templated legal notices. Requires providing PII (Name, Address, Email) so the broker can match the correct identity in their database.
- `MANUAL`: Provided for brokers that require high-friction identity verification (e.g., uploading a notarized document).

## Development Workflow
1. **Modify Schema:** Update `prisma/schema.prisma`.
2. **Migrate:** Run `npx prisma migrate dev`.
3. **Generate Client:** Run `npx prisma generate`.
4. **Run Dev:** Use `npm run incognito -- [command]`.

## Adding a New Broker
To add a broker, update `prisma/seed.ts` with the broker's metadata and run `npx prisma db seed`. If the broker uses a `WEB_FORM` strategy, you will eventually need to add a Playwright handler for their specific domain.

## Testing
- Unit tests should focus on the templating engine and database state transitions.
- Integration tests use Playwright's "headful" mode to verify that form selectors remain valid.
