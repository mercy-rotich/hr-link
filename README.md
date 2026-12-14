# HR-Link: HR Management Information System for Tumaini SACCO Ltd

The working demo system for the ICT Project Management project *"Develop an ICT project to support the success of a human resource department"*. It implements the eight modules described in the project write-up for **Tumaini SACCO Ltd** (a fictional co-operative with 250 staff across 6 branches).

| Module | What you can show |
|---|---|
| Employee records | Search, filter, add, edit and exit staff. Sensitive data (pay, ID, KRA PIN, bank) only visible to HR |
| Payroll | Run a month: PAYE, NSSF (Tier I + II), SHIF and Housing Levy worked out for everyone. Draft → finalise. Bank file and statutory returns as CSV |
| Leave | Apply (working days counted, weekends and Kenyan public holidays skipped), balances, manager approval queue |
| Recruitment | Vacancies, applicant pipeline (Applied → Shortlisted → Interview → Offer → Hired), one click from "Hired" to a new employee record |
| Performance | Appraisal cycles, employee self-assessment, manager review on a 1–5 scale |
| Training | Courses, self-enrolment with seat limits, attendance marking |
| Employee self-service (My HR) | Payslips, leave balance, training, update own contact details |
| Reports & dashboard | Headcount, turnover, payroll cost by branch, leave taken, training spend. Every table exports to CSV |

Plus **Settings** (statutory rates stored in the database, not in code: risk R6 in the write-up) and an **audit log** (Data Protection Act, 2019).

## Run it

Needs **Node.js 20.9 or newer**.

```bash
npm install
npm run dev
```

Open http://localhost:3000. The database (`data/hr-link.db`, SQLite) is created and filled with demo data the first time a page loads. No database server is needed.

To start the demo again from clean data: stop the server, run `npm run db:reset`, start it again.

## Put it online (free, on Render)

1. Sign in at https://render.com with GitHub.
2. **New → Blueprint**, pick this repository, click **Apply**. Render reads `render.yaml` and builds it (about 5 minutes).
3. You get a link like `https://hr-link-xxxx.onrender.com`. Share it with the group.

Free-tier notes: the site sleeps after 15 minutes with no visitors, and the first visit after that takes about a minute to wake up. **Open the link a few minutes before presenting.** Each time it wakes up it starts with fresh demo data, so changes made during one demo don't carry into the next.

## Demo accounts

All use the password **`Demo@2026`**. The sign-in page has one-click buttons for each.

| Who | Email | Role |
|---|---|---|
| Grace Wanjiru, HR Manager | hr@tumaini.co.ke | HR: everything |
| Peter Otieno, Branch Manager, Naivasha | manager@tumaini.co.ke | Line manager: team of 34, approves leave, reviews appraisals |
| Faith Chebet, Customer Service Officer | employee@tumaini.co.ke | Employee: self-service only |

## Suggested 5-minute demo

1. **Faith (employee)**: Dashboard → *Leave* → apply 21 Dec – 2 Jan. HR-Link counts **8 working days** (skips weekends, Christmas, Boxing Day and New Year). Show *My HR* → open a payslip.
2. **Peter (manager)**: the Leave badge shows waiting requests → *Approvals* → approve Faith's leave. Open *Performance* → a self-assessed appraisal → complete the review.
3. **Grace (HR)**: *Payroll* → run **December 2026** → 250 payslips calculated, the "Where the money goes" bar, then *Finalise*. Download the bank file. Open *Settings* to show rates are editable (no code change when the law changes) and the audit log. Finish on *Reports*.
4. Optional: *Recruitment* → Credit Officer → move an applicant to *Hired* → *Create employee record*.

## How it is built

- **Next.js 16** (App Router, Server Components, Server Actions), **React 19**, **TypeScript** (strict)
- **SQLite** via `better-sqlite3`: one file, zero setup
- **Tailwind CSS v4** with design tokens in `src/app/globals.css`; **Recharts** for charts; **Zod** for validation; **lucide-react** icons
- Passwords hashed with scrypt; sessions in an http-only cookie; every page and action checks the user's role on the server

```
src/
├── app/          routes only: each page arranges feature components
├── features/     one folder per module: employees, payroll, leave, recruitment, performance,
│                 training, reports, settings, self-service, dashboard, auth, shell
├── core/         database (schema + seed), auth & permissions, organisation tree, statutory payroll maths
└── shared/       UI kit, charts and domain-free helpers (money in cents, dates, forms)
```

Money is always stored as whole **cents** (integers) and rates as **basis points**, so there are no rounding errors in payroll.

## Notes

- Statutory rates are seeded with the values effective **February 2025** (PAYE bands, personal relief KES 2,400, NSSF 6% with limits KES 8,000 / 72,000, SHIF 2.75% (min KES 300), Housing Levy 1.5%). Check the current KRA/NSSF/SHA rates before presenting and update them in *Settings* if they have changed.
- All people, ID numbers and figures are made up.
