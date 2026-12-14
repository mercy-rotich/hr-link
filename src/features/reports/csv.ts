import { formatPeriod } from "@/shared/lib/dates";
import { headcountByBranch, latestFinalisedPeriod, leaveUtilisation, payrollByBranch, turnover } from "./queries";

const kes = (c: number) => (c / 100).toFixed(2);

export const REPORTS = {
  headcount: { file: "headcount-by-branch", rows: () => [["Branch", "Total", "Female", "Male", "Permanent", "Contract/Intern"], ...headcountByBranch().map((r) => [r.branch, r.total, r.female, r.male, r.permanent, r.contract])] },
  turnover: { file: "leavers", rows: (y: string) => [["Staff no", "Name", "Job title", "Branch", "Exit date", "Reason"], ...turnover(y).leavers.map((l) => [l.staff_no, l.name, l.job_title, l.branch, l.exit_date, l.exit_reason])] },
  leave: { file: "leave-utilisation", rows: (y: string) => [["Leave type", "Approved requests", "Days taken"], ...leaveUtilisation(y).map((r) => [r.type, r.requests, r.days])] },
  payroll: {
    file: "payroll-by-branch",
    rows: () => {
      const p = latestFinalisedPeriod() ?? "";
      return [[`Payroll by branch: ${p ? formatPeriod(p) : "none"}`], ["Branch", "Staff", "Gross", "PAYE", "NSSF (both)", "SHIF", "Housing Levy (both)", "Net", "Total cost"],
        ...payrollByBranch(p).map((r) => [r.branch, r.staff, kes(r.gross), kes(r.paye), kes(r.nssf), kes(r.shif), kes(r.ahl), kes(r.net), kes(r.cost)])];
    },
  },
} as const;

export type ReportKey = keyof typeof REPORTS;
