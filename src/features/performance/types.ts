export const RATINGS = [
  { value: 1, label: "Unsatisfactory" },
  { value: 2, label: "Needs improvement" },
  { value: 3, label: "Meets expectations" },
  { value: 4, label: "Exceeds expectations" },
  { value: 5, label: "Outstanding" },
] as const;

export type Cycle = { id: number; name: string; start_date: string; end_date: string; status: "Open" | "Closed" };
export type AppraisalStatus = "Not started" | "Self-assessed" | "Completed";
export type Appraisal = {
  id: number; cycle_id: number; cycle_name: string; cycle_status: "Open" | "Closed"; employee_id: number; name: string; staff_no: string; job_title: string; branch: string;
  manager_id: number | null; reviewer_name: string | null; goals: string; self_score: number | null; self_comment: string | null;
  manager_score: number | null; manager_comment: string | null; status: AppraisalStatus;
};
