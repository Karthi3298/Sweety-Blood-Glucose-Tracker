# Sweety

Sweety is a private daily glucose log for recording up to four readings per day, correcting entries and reviewing daily or monthly summaries. The demo uses fictional data.

![Daily log with three readings and an open dinner slot](docs/screenshots/daily-log.png)

[Dark mode](docs/screenshots/daily-log-dark.png) · [Mobile log](docs/screenshots/mobile-log.png) · [Month-to-date report](docs/screenshots/month-report.png) · [Mobile validation](docs/screenshots/mobile-validation.png)

Sweety starts with your device’s light or dark theme. Use the sun or moon button on the sign-in screen or in the header to switch themes. The browser remembers your choice across visits when local storage is available.

## Local setup

Tested with Node.js **22.14.0**, npm **10.9.2**, PostgreSQL **18.1** and Chrome **158** on Windows. The client uses React, React Router, Vite, plain CSS, Lucide and local DM Sans. The Express API uses pg, bcrypt, express-session and connect-pg-simple.

1. Install Node.js 22 LTS (22.13 or newer) and start PostgreSQL. Run the following from the repository root.

   ```sh
   npm ci
   cp .env.example .env
   ```

   In PowerShell use `Copy-Item .env.example .env` for the copy.

2. Create two empty databases. For example, open `psql -U postgres` as a database administrator and run the following. On Windows you can also use SQL Shell. The password prompt avoids saving a password in SQL history.

   ```sql
   CREATE ROLE sweety LOGIN;
   \password sweety
   CREATE DATABASE sweety OWNER sweety;
   CREATE DATABASE sweety_test OWNER sweety;
   ```

3. In the root `.env`, replace the password in both PostgreSQL URLs (URL-encode special characters). Set `SESSION_SECRET` to the output of this command.

   ```sh
   node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
   ```

   Keep `APP_TIME_ZONE=Asia/Kolkata`, `APP_ORIGIN=http://localhost:5173`, `PORT=3000` and `NODE_ENV=development` for the default setup. The origin must match the browser address exactly, without a trailing slash.

4. Apply migrations, optionally create the demo, then start both servers.

   ```sh
   npm run db:migrate
   npm run db:seed
   npm run dev
   ```

Open [localhost:5173](http://localhost:5173). Sign in with **demo@example.com** and **SweetyDemo26** or register a new account. Passwords require at least eight characters and at most 72 UTF-8 bytes. Registration returns you to sign-in.

The seed creates Nila Rao, the preceding month and available days this month, leaving gaps on the sixth. On the seed date, dinner is open. Add 131 mg/dL to change the average from 120.3 to 123.0. Seeding skips an existing demo email entirely, preserving edits and deletions. After a date change, select the original seed date to revisit that example. Seeding is disabled in production.

For separate terminals run `npm run server` and `npm run client`. Vite proxies `/api` to Express. To try the compiled app, stop the dev servers, set `APP_ORIGIN=http://127.0.0.1:3000` in development, run `npm run build` followed by `npm start` and open that address. Restore the development origin for Vite.

## Checks

```sh
npm run lint
npm test
npm run build
npm run test:browser
```

- `npm test` runs the API suite with Node’s test runner, Supertest and real PostgreSQL, then the form suite with Vitest and React Testing Library. Use `npm run test:form` to run the form tests alone.
- The API and browser suites migrate `TEST_DATABASE_URL` automatically and remove only the random accounts they create. Use a distinct database name ending in `_test`. Database tests refuse production.
- The browser test needs the build and installed Google Chrome. It runs against a temporary Express port with a fixed clock, covering a new account, validation, date changes, keyboard focus, retry, charts, reports and logout.

## API

Send JSON for data writes and keep the session cookie. Errors have `error.code`, `error.message` and an optional `error.field`.

| Method | Path | Result |
| --- | --- | --- |
| POST | `/api/auth/register` | Register with name, email and password |
| POST | `/api/auth/login` | Start a session with email and password |
| GET | `/api/auth/me` | Current user and today |
| POST | `/api/auth/logout` | End the session |
| GET | `/api/readings` | All owned readings or filter with `?date=YYYY-MM-DD` |
| POST | `/api/readings` | Add a date, slot and integer value |
| PUT | `/api/readings/:id` | Replace those three fields |
| DELETE | `/api/readings/:id` | Remove an owned reading |
| GET | `/api/reports?date=YYYY-MM-DD&period=daily` | Summary and readings or recorded days |

## Notes

- Reading dates are calendar strings. The API computes today in the configured timezone. The client rechecks on focus. Future dates are unavailable. The date in the URL anchors both views.
- The daily range is one day. `monthToDate` begins on the first and includes the selected day. `previousMonth` covers the preceding calendar month. SQL uses an inclusive start and exclusive end. Each average uses all underlying readings and rounds once to one decimal place. Missing statistics appear as dashes.
- The SVG trend uses the same daily averages as the monthly breakdown. Missing days leave gaps. Hover over or focus a point for its date, average and reading count.
- The server takes the user ID from the session. All reading queries filter by that ID. A missing or foreign reading returns 404. PostgreSQL restricts slot names and enforces one row per user, date and slot even during simultaneous saves. Conflicts return 409.
- Sessions use an HTTP-only cookie with an eight-hour lifetime. Production mode expects HTTPS through a trusted loopback proxy. This assignment is intended for local use with synthetic data. Before real use, add rate limiting, account recovery, operational monitoring and a privacy and security review.

## Future Improvements

Given additional development time, I would focus on
improving usability, security, scalability and the
overall patient experience.

### User Experience

- Introduce configurable reminders for missing glucose
  readings using BullMQ and background workers.
- Support custom date ranges for historical reports.
- Enable PDF and CSV report exports for medical
  consultations.
- Add multilingual support and offline functionality
  through a Progressive Web App (PWA).

### Analytics and Reporting

- Introduce weekly and month-over-month comparisons.
- Provide slot-wise glucose trend visualisations.
- Allow users to compare historical reading patterns
  across different time periods.

### Security and Privacy

- Implement two-factor authentication and secure
  password recovery.
- Introduce role-based access control for doctors
  and patients.
- Allow patients to grant and revoke access to
  their reports.
- Maintain audit logs for sensitive operations.

### Performance and Scalability

- Implement Redis caching for frequently accessed
  reports with automatic cache invalidation.
- Introduce background processing for notifications
  and report generation.
- Optimise database queries based on actual
  performance measurements.

### Testing and Reliability

- Expand automated integration and end-to-end
  testing using Playwright.
- Configure a CI/CD pipeline using GitHub Actions.
- Introduce application monitoring, error tracking,
  and automated database backups.

### Long-Term Vision

Explore integration with compatible glucose monitoring
devices and AI-assisted historical summaries while
maintaining patient privacy and avoiding automated
medical recommendations.
