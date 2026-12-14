export type EmployeeListItem = {
  id: number; staff_no: string; name: string; job_title: string; department: string; branch: string;
  employment_type: string; status: "Active" | "Exited"; hire_date: string; phone: string; email: string;
};

export type Employee = {
  id: number; staff_no: string; first_name: string; last_name: string; gender: string; date_of_birth: string;
  national_id: string; kra_pin: string; nssf_no: string; shif_no: string; phone: string; email: string;
  job_title: string; department_id: number; department: string; branch_id: number; branch: string;
  manager_id: number | null; manager_name: string | null; employment_type: string; status: "Active" | "Exited";
  hire_date: string; exit_date: string | null; exit_reason: string | null;
  basic_salary_cents: number; house_allowance_cents: number; bank_name: string; bank_account: string;
  next_of_kin_name: string | null; next_of_kin_phone: string | null;
};

export type EmployeeFilters = { q?: string; branch?: string; dept?: string; status?: string; page?: string };
