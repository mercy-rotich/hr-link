export type Training = {
  id: number; title: string; provider: string; category: string; start_date: string; end_date: string; venue: string; capacity: number;
  cost_per_person_cents: number; description: string; enrolled: number; attended: number;
};
export type Enrolment = { id: number; employee_id: number; name: string; staff_no: string; job_title: string; branch: string; attended: number | null };

export function trainingStatus(t: { start_date: string; end_date: string }, today: string) {
  if (t.end_date < today) return "Completed" as const;
  if (t.start_date <= today) return "Ongoing" as const;
  return "Upcoming" as const;
}
