import type Database from "better-sqlite3";
import { hashPassword } from "../auth/password";
import { calculatePayslip, DEFAULT_RATES } from "../payroll/statutory";
import { addDays, addMonths, workingDaysBetween } from "@/shared/lib/dates";
import { BANKS, BRANCHES, BRANCH_SIZES, DEPARTMENTS, FEMALE, GOALS, JOBS, LEAVE_REASONS, LEAVE_TYPES, MALE, SURNAMES } from "./seed-data";

type Emp = { id: number; title: string; branch: number; manager: number | null; gender: "Female" | "Male"; first: string; last: string; hire: string; exit?: string; salary: number };

function rng(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function seed(conn: Database.Database) {
  const rand = rng(20261214);
  const pick = <T,>(a: T[]) => a[Math.floor(rand() * a.length)];
  const int = (min: number, max: number) => min + Math.floor(rand() * (max - min + 1));
  const digits = (n: number) => Array.from({ length: n }, () => int(0, 9)).join("");
  const dateBetween = (from: string, to: string) => {
    const a = Date.parse(from), b = Date.parse(to);
    return new Date(a + rand() * (b - a)).toISOString().slice(0, 10);
  };

  const tx = conn.transaction(() => {
    BRANCHES.forEach((b) => conn.prepare("INSERT INTO branches (name, town) VALUES (?, ?)").run(b.name, b.town));
    DEPARTMENTS.forEach((d) => conn.prepare("INSERT INTO departments (name) VALUES (?)").run(d));
    const deptId = (name: string) => DEPARTMENTS.indexOf(name) + 1;

    // ---- Build the organisation ----
    const emps: Emp[] = [];
    const add = (title: string, branch: number, manager: number | null, fixed?: [string, string, "Female" | "Male"], hire?: string) => {
      const gender = fixed?.[2] ?? (rand() < 0.52 ? "Female" : "Male");
      const e: Emp = {
        id: emps.length + 1, title, branch, manager, gender,
        first: fixed?.[0] ?? pick(gender === "Female" ? FEMALE : MALE),
        last: fixed?.[1] ?? pick(SURNAMES),
        hire: hire ?? dateBetween(title.includes("Manager") || title.includes("Supervisor") ? "2012-01-01" : "2015-01-01", "2026-10-31"),
        salary: Math.round((JOBS[title].salary * (0.92 + rand() * 0.16)) / 500) * 500,
      };
      emps.push(e);
      return e.id;
    };

    const ceo = add("Chief Executive Officer", 1, null, ["Samuel", "Kiprotich", "Male"], "2014-03-01");
    const hrm = add("HR Manager", 1, ceo, ["Grace", "Wanjiru", "Female"], "2016-07-01");
    for (let i = 0; i < 7; i++) add("HR Officer", 1, hrm);
    const fin = add("Finance Manager", 1, ceo, ["Daniel", "Mwangi", "Male"], "2015-02-01");
    for (let i = 0; i < 4; i++) add("Accountant", 1, fin);
    for (let i = 0; i < 7; i++) add("Accounts Assistant", 1, fin);
    const ict = add("ICT Manager", 1, ceo, ["Brian", "Kipchumba", "Male"], "2018-05-01");
    for (let i = 0; i < 2; i++) add("Systems Administrator", 1, ict);
    const ops = add("Operations Manager", 1, ceo, ["Lucy", "Njeri", "Female"], "2015-09-01");
    for (let i = 0; i < 4; i++) add("Operations Officer", 1, ops);
    const mkt = add("Marketing Manager", 1, ceo, ["Joy", "Achieng", "Female"], "2019-01-07");
    for (let i = 0; i < 4; i++) add("Marketing Officer", 1, mkt);
    const headOffice = emps.length; // 34

    let faithId = 0, peterId = 0;
    BRANCH_SIZES.forEach((size, idx) => {
      const branch = idx + 1;
      const isNaivasha = branch === 2;
      const bm = add("Branch Manager", branch, ops, isNaivasha ? ["Peter", "Otieno", "Male"] : undefined);
      if (isNaivasha) peterId = bm;
      const cs = add("Credit Supervisor", branch, bm);
      const css = add("Customer Service Supervisor", branch, bm);
      const rest = size - 3 - (branch === 1 ? headOffice : 0);
      const pool = rest - 5;
      const credit = Math.floor(pool * 0.4), tellers = Math.floor(pool * 0.3), cso = pool - credit - tellers;
      add("Driver", branch, bm); add("Office Assistant", branch, bm); add("Office Assistant", branch, bm);
      add("Marketing Officer", branch, bm); add("Marketing Officer", branch, bm);
      for (let i = 0; i < credit; i++) add("Credit Officer", branch, cs);
      for (let i = 0; i < tellers; i++) add("Teller", branch, css);
      for (let i = 0; i < cso; i++) {
        const id = add("Customer Service Officer", branch, css, isNaivasha && i === 0 ? ["Faith", "Chebet", "Female"] : undefined, isNaivasha && i === 0 ? "2022-04-04" : undefined);
        if (isNaivasha && i === 0) faithId = id;
      }
    });

    // 14 people who left during 2026 (for turnover reports)
    const exitReasons = ["Resignation", "Resignation", "Resignation", "Contract ended", "Retirement", "Dismissal"];
    const leavers: { id: number; reason: string }[] = [];
    for (let i = 0; i < 14; i++) {
      const branch = int(1, 6);
      const title = pick(["Credit Officer", "Teller", "Customer Service Officer", "Marketing Officer", "Accounts Assistant"]);
      const id = add(title, branch, null, undefined, dateBetween("2016-01-01", "2024-12-31"));
      emps[id - 1].exit = dateBetween("2026-01-15", "2026-11-28");
      leavers.push({ id, reason: pick(exitReasons) });
    }

    const insEmp = conn.prepare(`INSERT INTO employees (id, staff_no, first_name, last_name, gender, date_of_birth, national_id, kra_pin, nssf_no, shif_no, phone, email,
      job_title, department_id, branch_id, manager_id, employment_type, status, hire_date, exit_date, exit_reason, basic_salary_cents, house_allowance_cents,
      bank_name, bank_account, next_of_kin_name, next_of_kin_phone) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`);
    const emails = new Set<string>();
    for (const e of emps) {
      let email = `${e.first}.${e.last}`.toLowerCase();
      if (emails.has(email)) email += e.id;
      emails.add(email);
      const leaver = leavers.find((l) => l.id === e.id);
      const contract = !e.title.includes("Manager") && !e.title.includes("Supervisor") && rand() < 0.14;
      insEmp.run(
        e.id, `TS${String(e.id).padStart(4, "0")}`, e.first, e.last, e.gender, dateBetween("1968-01-01", "2002-12-31"),
        String(21_000_000 + e.id * 7_919), `A00${digits(7)}${pick(["K", "M", "P", "Z"])}`, digits(9), digits(10),
        `07${int(10, 99)} ${digits(3)} ${digits(3)}`, `${email}@tumaini.co.ke`,
        e.title, deptId(JOBS[e.title].dept), e.branch, e.manager, contract ? "Contract" : "Permanent", leaver ? "Exited" : "Active",
        e.hire, e.exit ?? null, leaver?.reason ?? null, e.salary * 100, Math.round(e.salary * 0.15 / 100) * 100 * 100,
        pick(BANKS), digits(13), `${pick([...FEMALE, ...MALE])} ${e.last}`, `07${int(10, 99)} ${digits(3)} ${digits(3)}`,
      );
    }

    // ---- Demo users (password for all: Demo@2026) ----
    const pw = hashPassword("Demo@2026");
    const insUser = conn.prepare("INSERT INTO users (email, password_hash, role, employee_id) VALUES (?, ?, ?, ?)");
    insUser.run("hr@tumaini.co.ke", pw, "hr", hrm);
    insUser.run("manager@tumaini.co.ke", pw, "manager", peterId);
    insUser.run("employee@tumaini.co.ke", pw, "employee", faithId);

    conn.prepare("INSERT INTO settings (key, value) VALUES (?, ?)").run("statutory_rates", JSON.stringify(DEFAULT_RATES));

    // ---- Payroll: June – November 2026 finalised ----
    const insRun = conn.prepare("INSERT INTO payroll_runs (period, status, created_by, created_at, finalised_at) VALUES (?, 'Finalised', ?, ?, ?)");
    const insSlip = conn.prepare(`INSERT INTO payslips (run_id, employee_id, basic, house, gross, nssf, shif, ahl, taxable, tax_before_relief, relief, paye, net, employer_nssf, employer_ahl)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`);
    const rows = conn.prepare("SELECT id, basic_salary_cents b, house_allowance_cents h, hire_date, exit_date FROM employees").all() as { id: number; b: number; h: number; hire_date: string; exit_date: string | null }[];
    for (let p = "2026-06"; p <= "2026-11"; p = addMonths(p, 1)) {
      const runId = insRun.run(p, hrm, `${p}-24 09:00:00`, `${p}-26 15:30:00`).lastInsertRowid;
      for (const r of rows) {
        if (r.hire_date > `${p}-31` || (r.exit_date && r.exit_date < `${p}-01`)) continue;
        const s = calculatePayslip(r.b, r.h, DEFAULT_RATES);
        insSlip.run(runId, r.id, s.basic, s.house, s.gross, s.nssf, s.shif, s.ahl, s.taxable, s.taxBeforeRelief, s.relief, s.paye, s.net, s.employerNssf, s.employerAhl);
      }
    }

    // ---- Leave ----
    LEAVE_TYPES.forEach((t) => conn.prepare("INSERT INTO leave_types (name, days_per_year, calendar_days, description) VALUES (?, ?, ?, ?)").run(t.name, t.days, t.calendar, t.description));
    const insLeave = conn.prepare(`INSERT INTO leave_requests (employee_id, leave_type_id, start_date, end_date, days, reason, status, decided_by, decided_at, decision_comment, created_at)
      VALUES (?,?,?,?,?,?,?,?,?,?,?)`);
    const leave = (e: Emp, type: number, start: string, len: number, status: string) => {
      const calendar = LEAVE_TYPES[type - 1].calendar === 1;
      let end = addDays(start, len - 1);
      if (!calendar) { let d = start; let n = 0; while (true) { if (workingDaysBetween(d, d) === 1) n++; if (n === len) break; d = addDays(d, 1); } end = d; }
      const days = calendar ? len : workingDaysBetween(start, end);
      const decided = status === "Pending" ? null : addDays(start, -int(3, 10));
      insLeave.run(e.id, type, start, end, days, type === 2 ? "Unwell, doctor's note attached" : pick(LEAVE_REASONS), status,
        status === "Pending" || status === "Cancelled" ? null : (e.manager ?? hrm), decided ? `${decided} 10:15:00` : null,
        status === "Rejected" ? "Branch is short-staffed on those dates. Please pick other dates." : null, `${addDays(decided ?? "2026-12-10", -2)} 08:40:00`);
    };
    const active = emps.filter((e) => !e.exit);
    for (const e of active) {
      if (e.id === faithId) continue;
      if (rand() < 0.55) leave(e, 1, dateBetween("2026-01-12", "2026-11-20"), int(3, 10), rand() < 0.08 ? "Rejected" : "Approved");
      if (rand() < 0.2) leave(e, 2, dateBetween("2026-02-01", "2026-11-30"), int(1, 4), "Approved");
      if (rand() < 0.05) leave(e, 5, dateBetween("2026-03-01", "2026-11-30"), int(2, 4), "Approved");
    }
    const mothers = active.filter((e) => e.gender === "Female" && e.title !== "HR Manager").slice(10, 13);
    mothers.forEach((e) => leave(e, 3, dateBetween("2026-04-01", "2026-09-01"), 90, "Approved"));
    leave(emps[faithId - 1], 1, "2026-08-10", 5, "Approved");
    const naivashaTeam = active.filter((e) => e.branch === 2 && e.id !== peterId && e.id !== faithId);
    naivashaTeam.slice(0, 5).forEach((e, i) => leave(e, i === 3 ? 2 : 1, ["2026-12-21", "2026-12-28", "2027-01-05", "2026-12-16", "2027-01-11"][i], [5, 3, 7, 2, 4][i], "Pending"));
    active.filter((e) => e.branch !== 2 && e.id > headOffice).slice(20, 26).forEach((e, i) => leave(e, 1, addDays("2026-12-21", i * 3), int(3, 8), "Pending"));

    // ---- Recruitment ----
    const insVac = conn.prepare("INSERT INTO vacancies (title, department_id, branch_id, openings, closing_date, description, status, created_at) VALUES (?,?,?,?,?,?,?,?)");
    const insApp = conn.prepare("INSERT INTO applicants (vacancy_id, full_name, email, phone, stage, interview_at, notes, applied_at) VALUES (?,?,?,?,?,?,?,?)");
    const vacancies = [
      { title: "Credit Officer", dept: "Credit", branch: 3, openings: 2, closing: "2027-01-10", status: "Open", created: "2026-11-25", stages: ["Applied", "Applied", "Applied", "Shortlisted", "Shortlisted", "Interview", "Interview", "Rejected", "Rejected"] },
      { title: "Teller", dept: "Customer Service", branch: 6, openings: 1, closing: "2026-12-20", status: "Open", created: "2026-11-18", stages: ["Applied", "Applied", "Shortlisted", "Interview", "Offer", "Rejected", "Rejected"] },
      { title: "Systems Administrator", dept: "ICT", branch: 1, openings: 1, closing: "2027-01-15", status: "Open", created: "2026-12-02", stages: ["Applied", "Applied", "Applied", "Shortlisted", "Applied", "Rejected"] },
      { title: "Marketing Officer", dept: "Marketing", branch: 4, openings: 1, closing: "2026-10-31", status: "Closed", created: "2026-09-28", stages: ["Hired", "Rejected", "Rejected", "Rejected", "Rejected"] },
    ];
    for (const v of vacancies) {
      const vid = insVac.run(v.title, deptId(JOBS[v.title].dept), v.branch, v.openings, v.closing,
        `Tumaini SACCO is looking for a ${v.title} for our ${BRANCHES[v.branch - 1].name} office. Requirements: relevant diploma or degree, 2+ years' experience, and strong integrity.`,
        v.status, `${v.created} 09:00:00`).lastInsertRowid;
      v.stages.forEach((stage) => {
        const g = rand() < 0.5 ? "Female" : "Male";
        const name = `${pick(g === "Female" ? FEMALE : MALE)} ${pick(SURNAMES)}`;
        insApp.run(vid, name, `${name.toLowerCase().replace(" ", ".")}@gmail.com`, `07${int(10, 99)} ${digits(3)} ${digits(3)}`, stage,
          stage === "Interview" || stage === "Offer" ? `${addDays(v.closing, int(-6, 5))} ${int(9, 15)}:00` : null,
          stage === "Rejected" ? "Did not meet minimum requirements." : null, dateBetween(v.created, addDays(v.created, 14)));
      });
    }

    // ---- Performance ----
    conn.prepare("INSERT INTO appraisal_cycles (name, start_date, end_date, status) VALUES ('2026 Mid-Year Review', '2026-01-01', '2026-06-30', 'Closed')").run();
    conn.prepare("INSERT INTO appraisal_cycles (name, start_date, end_date, status) VALUES ('2026 Annual Review', '2026-07-01', '2026-12-31', 'Open')").run();
    const insAppr = conn.prepare("INSERT INTO appraisals (cycle_id, employee_id, reviewer_id, goals, self_score, self_comment, manager_score, manager_comment, status) VALUES (?,?,?,?,?,?,?,?,?)");
    const score = () => pick([2, 3, 3, 3, 4, 4, 4, 4, 5, 5]);
    for (const e of emps) {
      if (e.manager === null && !e.exit) continue;
      const goals = GOALS[e.title] ?? GOALS.default;
      if (e.hire <= "2026-03-31") {
        const s = score();
        insAppr.run(1, e.id, e.manager, goals, s, "Met most of my targets.", Math.max(1, Math.min(5, s + int(-1, 0))), "Good effort. Keep improving turnaround time.", "Completed");
      }
      if (e.exit) continue;
      const roll = rand();
      const inNaivasha = e.branch === 2 && e.id !== peterId;
      const status = e.id === faithId ? "Not started" : inNaivasha && roll < 0.45 ? "Self-assessed" : roll < 0.2 ? "Completed" : roll < 0.45 ? "Self-assessed" : "Not started";
      const s = score();
      insAppr.run(2, e.id, e.manager, goals, status === "Not started" ? null : s, status === "Not started" ? null : "I achieved my key targets this half.",
        status === "Completed" ? s : null, status === "Completed" ? "Solid performance this period." : null, status);
    }

    // ---- Training ----
    const insTr = conn.prepare("INSERT INTO trainings (title, provider, category, start_date, end_date, venue, capacity, cost_per_person_cents, description) VALUES (?,?,?,?,?,?,?,?,?)");
    const insEn = conn.prepare("INSERT INTO training_enrolments (training_id, employee_id, attended) VALUES (?,?,?)");
    const trainings = [
      ["HR-Link System Training", "HR-Link project team", "Systems", "2027-01-12", "2027-01-14", "Nakuru HQ Boardroom", 30, 0, "Hands-on training on the new HR-Link system for HR staff and line managers."],
      ["Data Protection Act Compliance", "ODPC-accredited trainer", "Compliance", "2026-11-18", "2026-11-18", "Nakuru HQ Boardroom", 40, 450_000, "Handling personal data under the Data Protection Act, 2019."],
      ["Customer Service Excellence", "Kenya Institute of Management", "Soft skills", "2026-09-09", "2026-09-10", "Naivasha Branch", 30, 1_200_000, "Member experience, complaint handling and service standards."],
      ["Credit Risk & Loan Appraisal", "Co-operative University of Kenya", "Technical", "2027-02-03", "2027-02-05", "Eldoret Branch", 25, 1_800_000, "Loan appraisal, credit scoring and managing portfolio at risk."],
      ["Fire Safety & First Aid", "St John Ambulance Kenya", "Health & safety", "2026-10-15", "2026-10-15", "Nakuru HQ", 35, 300_000, "Fire marshal duties, evacuation and basic first aid."],
      ["Leadership for Supervisors", "Strathmore Business School", "Leadership", "2027-01-26", "2027-01-28", "Nakuru HQ Boardroom", 20, 3_500_000, "Coaching, delegation and leading teams through change."],
    ] as const;
    const trIds = trainings.map((t) => Number(insTr.run(...t).lastInsertRowid));
    const managers = active.filter((e) => /Manager|Supervisor/.test(e.title));
    const enrol = (tid: number, list: Emp[], past: boolean) => list.forEach((e) => insEn.run(tid, e.id, past ? (rand() < 0.9 ? 1 : 0) : null));
    enrol(trIds[0], [...active.filter((e) => e.title.startsWith("HR")), ...managers.filter((m) => m.title === "Branch Manager")], false);
    enrol(trIds[1], active.filter((e) => e.branch === 1).slice(0, 38), true);
    enrol(trIds[2], [emps[faithId - 1], ...active.filter((e) => e.title === "Customer Service Officer" && e.id !== faithId).slice(0, 24)], true);
    enrol(trIds[3], active.filter((e) => e.title === "Credit Officer").slice(0, 18), false);
    enrol(trIds[4], active.filter((e) => e.branch <= 2).slice(5, 35), true);
    enrol(trIds[5], managers.filter((m) => m.title.includes("Supervisor")).slice(0, 12), false);

    conn.prepare("INSERT INTO audit_log (actor_id, action, detail, created_at) VALUES (?, 'system.seeded', 'Demo data loaded', datetime('now'))").run(hrm);
  });
  tx();
}
