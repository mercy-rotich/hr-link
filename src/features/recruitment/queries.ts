import { db } from "@/core/db";
import type { Applicant, Vacancy } from "./types";

const BASE = `SELECT v.*, d.name department, b.name branch, COUNT(a.id) applicants,
  SUM(CASE WHEN a.stage IN ('Shortlisted','Interview','Offer') THEN 1 ELSE 0 END) in_progress,
  SUM(CASE WHEN a.stage = 'Hired' THEN 1 ELSE 0 END) hired
  FROM vacancies v JOIN departments d ON d.id = v.department_id JOIN branches b ON b.id = v.branch_id LEFT JOIN applicants a ON a.vacancy_id = v.id`;

export function listVacancies() {
  return db().prepare(`${BASE} GROUP BY v.id ORDER BY v.status DESC, v.closing_date`).all() as Vacancy[];
}

export function getVacancy(id: number) {
  return db().prepare(`${BASE} WHERE v.id = ? GROUP BY v.id`).get(id) as Vacancy | undefined;
}

export function vacancyApplicants(id: number) {
  return db().prepare("SELECT * FROM applicants WHERE vacancy_id = ? ORDER BY applied_at").all(id) as Applicant[];
}

export function openVacancyStats() {
  return db().prepare("SELECT COUNT(DISTINCT v.id) vacancies, COUNT(a.id) applicants FROM vacancies v LEFT JOIN applicants a ON a.vacancy_id = v.id WHERE v.status = 'Open'").get() as { vacancies: number; applicants: number };
}
