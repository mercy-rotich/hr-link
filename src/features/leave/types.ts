export type LeaveType = { id: number; name: string; days_per_year: number; calendar_days: number; description: string };
export type Balance = LeaveType & { used: number; pending: number; remaining: number };
export type LeaveRequest = {
  id: number; employee_id: number; name: string; staff_no: string; branch: string; job_title: string; type: string; leave_type_id: number;
  start_date: string; end_date: string; days: number; reason: string; status: "Pending" | "Approved" | "Rejected" | "Cancelled";
  decided_by_name: string | null; decided_at: string | null; decision_comment: string | null; created_at: string;
};
