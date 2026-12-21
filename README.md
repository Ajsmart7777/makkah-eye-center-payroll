# Makkah Specialist Eye Center Payroll

React and TypeScript payroll portal for Netlify, CockroachDB and Flutterwave.

## Setup
1. Create a CockroachDB database and run db/schema.sql in its SQL console.
2. Add DATABASE_URL, APP_PIN_HASH, SESSION_SECRET and FLW_SECRET_KEY as Netlify environment variables. Keep real secrets out of Git.
3. Generate a bcrypt PIN hash locally with: node -e "require('bcryptjs').hash('1234',12).then(console.log)". Replace the example PIN immediately.
4. Deploy this repository on Netlify using the included netlify.toml.
5. Use Flutterwave test credentials first. Configure and verify provider bank codes before live transfers.

## Features
- Four-digit accountant PIN authentication and signed sessions.
- Staff directory, bank/cash payment method and payroll periods.
- Configurable additions and deductions, net pay calculation and payroll finalization lock.
- Transfer submission records with deterministic references to reduce duplicate submissions.
- Excel export and A4 landscape print styling.
- Server-side audit records.

## Production requirements
The current transfer endpoint is a first integration pass. Bank names must be mapped to Flutterwave bank codes. Add webhook signature validation, provider status reconciliation, safe failed-transfer retry, and bank account-name enquiry before live payroll use. Review security, database backups and access policies. Do not use live transfer credentials until the complete payment lifecycle has been tested.
