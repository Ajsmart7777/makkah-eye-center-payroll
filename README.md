# Makkah Specialist Eye Center Payroll

Payroll portal built with React + TypeScript, Netlify Functions, CockroachDB and Flutterwave.

## Deploy to Netlify
1. In Netlify, choose **Add new site → Import an existing project → GitHub**.
2. Select `Ajsmart7777/makkah-eye-center-payroll`, branch `main`.
3. Build command: `npm run build`; publish directory: `dist`. The included netlify.toml already sets these.
4. Add the environment variables below in Site configuration → Environment variables. Never commit real secrets.
5. Deploy, then run the SQL file below in CockroachDB's SQL console before signing in.

## Required environment variables
- `DATABASE_URL`: CockroachDB connection string with TLS.
- `APP_PIN_HASH`: bcrypt hash of the accountant's four-digit PIN.
- `SESSION_SECRET`: random secret of at least 32 characters.
- `FLW_SECRET_KEY`: Flutterwave secret key. Start with a test key.
- `FLW_SECRET_HASH`: reserve for webhook verification when webhook handling is enabled.

Generate a bcrypt hash locally with:
`node -e "require('bcryptjs').hash('YOUR_NEW_PIN',12).then(console.log)"`
Do not use the example PIN in production.

## Database
Run the complete `db/schema.sql` in the CockroachDB SQL console. It includes an additive migration for `staff.bank_code`. Back up the database before applying schema changes to an existing production database.

## Included functionality
- Accountant PIN sign-in with an eight-hour signed session.
- Staff directory with cash or bank payment method.
- Flutterwave bank list and account-name enquiry before registering bank-paid staff.
- Payroll periods, additions and deductions, calculated net pay, and finalization lock.
- Bank transfer submission with deterministic references to prevent duplicate submissions.
- Transfer status reconciliation and audited manual-paid override with mandatory reason.
- Master payroll, bank schedule and cash schedule; Excel exports and A4 landscape print layout.
- Audit history.

## Payment safety
Use Flutterwave test mode first. Validate bank codes and test account resolution. A transfer submission that times out is marked `unknown` and must be reconciled in the Flutterwave dashboard before any retry; do not blindly resubmit it. This prevents accidental duplicate salary payments. Manual-paid is an accounting override, not proof from Flutterwave. Confirm payment independently and enter the reason. Configure Flutterwave webhooks and verify their signatures before relying on automatic payment updates.

## Production checklist
- Apply database schema and set all environment variables.
- Confirm accountant PIN and rotate SESSION_SECRET.
- Test staff bank verification and cash registration.
- Test draft payroll, locking, exports and report totals.
- Test Flutterwave test transfers and reconciliation.
- Set up database backups and restrict Netlify/GitHub account access.
- Do not run real salary transfers until a finance officer has verified the end-to-end payment lifecycle.


Build verification runs automatically on pushes to main and pull requests.
