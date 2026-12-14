export const STAGES = ["Applied", "Shortlisted", "Interview", "Offer", "Hired", "Rejected"] as const;
export type Stage = (typeof STAGES)[number];

export type Vacancy = {
  id: number; title: string; department_id: number; department: string; branch_id: number; branch: string; openings: number;
  closing_date: string; description: string; status: "Open" | "Closed"; created_at: string; applicants: number; in_progress: number; hired: number;
};

export type Applicant = { id: number; vacancy_id: number; full_name: string; email: string; phone: string; stage: Stage; interview_at: string | null; notes: string | null; applied_at: string };
