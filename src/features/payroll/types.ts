export type RunTotals = {
  period: string; status: "Draft" | "Finalised"; headcount: number; gross: number; paye: number; nssf: number; shif: number; ahl: number;
  net: number; employer_nssf: number; employer_ahl: number; created_at: string; finalised_at: string | null; id: number;
};

export type PayslipRow = {
  id: number; employee_id: number; staff_no: string; name: string; job_title: string; branch: string;
  basic: number; house: number; gross: number; nssf: number; shif: number; ahl: number; taxable: number;
  tax_before_relief: number; relief: number; paye: number; net: number; employer_nssf: number; employer_ahl: number;
};

export type PayslipDetail = PayslipRow & {
  period: string; run_status: "Draft" | "Finalised"; department: string; kra_pin: string; nssf_no: string; shif_no: string;
  bank_name: string; bank_account: string; hire_date: string;
};
