export const SCHEMA = /* sql */ `
PRAGMA foreign_keys = ON;

CREATE TABLE branches (id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE, town TEXT NOT NULL);
CREATE TABLE departments (id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE);

CREATE TABLE employees (
  id INTEGER PRIMARY KEY,
  staff_no TEXT NOT NULL UNIQUE,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  gender TEXT NOT NULL CHECK (gender IN ('Female','Male')),
  date_of_birth TEXT NOT NULL,
  national_id TEXT NOT NULL UNIQUE,
  kra_pin TEXT NOT NULL,
  nssf_no TEXT NOT NULL,
  shif_no TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT NOT NULL,
  job_title TEXT NOT NULL,
  department_id INTEGER NOT NULL REFERENCES departments(id),
  branch_id INTEGER NOT NULL REFERENCES branches(id),
  manager_id INTEGER REFERENCES employees(id),
  employment_type TEXT NOT NULL CHECK (employment_type IN ('Permanent','Contract','Intern')),
  status TEXT NOT NULL DEFAULT 'Active' CHECK (status IN ('Active','Exited')),
  hire_date TEXT NOT NULL,
  exit_date TEXT,
  exit_reason TEXT,
  basic_salary_cents INTEGER NOT NULL CHECK (basic_salary_cents >= 0),
  house_allowance_cents INTEGER NOT NULL DEFAULT 0,
  bank_name TEXT NOT NULL,
  bank_account TEXT NOT NULL,
  next_of_kin_name TEXT,
  next_of_kin_phone TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE users (
  id INTEGER PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('hr','manager','employee')),
  employee_id INTEGER NOT NULL REFERENCES employees(id)
);

CREATE TABLE sessions (id TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires_at TEXT NOT NULL);

CREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT NOT NULL, updated_at TEXT NOT NULL DEFAULT (datetime('now')));

CREATE TABLE payroll_runs (
  id INTEGER PRIMARY KEY,
  period TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL CHECK (status IN ('Draft','Finalised')),
  created_by INTEGER REFERENCES employees(id),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  finalised_at TEXT
);

CREATE TABLE payslips (
  id INTEGER PRIMARY KEY,
  run_id INTEGER NOT NULL REFERENCES payroll_runs(id) ON DELETE CASCADE,
  employee_id INTEGER NOT NULL REFERENCES employees(id),
  basic INTEGER NOT NULL, house INTEGER NOT NULL, gross INTEGER NOT NULL,
  nssf INTEGER NOT NULL, shif INTEGER NOT NULL, ahl INTEGER NOT NULL,
  taxable INTEGER NOT NULL, tax_before_relief INTEGER NOT NULL, relief INTEGER NOT NULL, paye INTEGER NOT NULL,
  net INTEGER NOT NULL, employer_nssf INTEGER NOT NULL, employer_ahl INTEGER NOT NULL,
  UNIQUE (run_id, employee_id)
);

CREATE TABLE leave_types (id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE, days_per_year INTEGER NOT NULL, calendar_days INTEGER NOT NULL DEFAULT 0, description TEXT NOT NULL);

CREATE TABLE leave_requests (
  id INTEGER PRIMARY KEY,
  employee_id INTEGER NOT NULL REFERENCES employees(id),
  leave_type_id INTEGER NOT NULL REFERENCES leave_types(id),
  start_date TEXT NOT NULL,
  end_date TEXT NOT NULL,
  days INTEGER NOT NULL,
  reason TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending','Approved','Rejected','Cancelled')),
  decided_by INTEGER REFERENCES employees(id),
  decided_at TEXT,
  decision_comment TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE vacancies (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  department_id INTEGER NOT NULL REFERENCES departments(id),
  branch_id INTEGER NOT NULL REFERENCES branches(id),
  openings INTEGER NOT NULL DEFAULT 1,
  closing_date TEXT NOT NULL,
  description TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Open' CHECK (status IN ('Open','Closed')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE applicants (
  id INTEGER PRIMARY KEY,
  vacancy_id INTEGER NOT NULL REFERENCES vacancies(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  stage TEXT NOT NULL DEFAULT 'Applied' CHECK (stage IN ('Applied','Shortlisted','Interview','Offer','Hired','Rejected')),
  interview_at TEXT,
  notes TEXT,
  applied_at TEXT NOT NULL
);

CREATE TABLE appraisal_cycles (id INTEGER PRIMARY KEY, name TEXT NOT NULL, start_date TEXT NOT NULL, end_date TEXT NOT NULL, status TEXT NOT NULL CHECK (status IN ('Open','Closed')));

CREATE TABLE appraisals (
  id INTEGER PRIMARY KEY,
  cycle_id INTEGER NOT NULL REFERENCES appraisal_cycles(id),
  employee_id INTEGER NOT NULL REFERENCES employees(id),
  reviewer_id INTEGER REFERENCES employees(id),
  goals TEXT NOT NULL,
  self_score INTEGER CHECK (self_score BETWEEN 1 AND 5),
  self_comment TEXT,
  manager_score INTEGER CHECK (manager_score BETWEEN 1 AND 5),
  manager_comment TEXT,
  status TEXT NOT NULL DEFAULT 'Not started' CHECK (status IN ('Not started','Self-assessed','Completed')),
  UNIQUE (cycle_id, employee_id)
);

CREATE TABLE trainings (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  provider TEXT NOT NULL,
  category TEXT NOT NULL,
  start_date TEXT NOT NULL,
  end_date TEXT NOT NULL,
  venue TEXT NOT NULL,
  capacity INTEGER NOT NULL,
  cost_per_person_cents INTEGER NOT NULL DEFAULT 0,
  description TEXT NOT NULL
);

CREATE TABLE training_enrolments (
  id INTEGER PRIMARY KEY,
  training_id INTEGER NOT NULL REFERENCES trainings(id) ON DELETE CASCADE,
  employee_id INTEGER NOT NULL REFERENCES employees(id),
  attended INTEGER,
  UNIQUE (training_id, employee_id)
);

CREATE TABLE audit_log (
  id INTEGER PRIMARY KEY,
  actor_id INTEGER REFERENCES employees(id),
  action TEXT NOT NULL,
  detail TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX idx_emp_branch ON employees(branch_id);
CREATE INDEX idx_emp_manager ON employees(manager_id);
CREATE INDEX idx_leave_emp ON leave_requests(employee_id);
CREATE INDEX idx_payslip_emp ON payslips(employee_id);
`;
