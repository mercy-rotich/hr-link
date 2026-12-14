import { db } from "@/core/db";
import type { Enrolment, Training } from "./types";

const BASE = `SELECT t.*, COUNT(en.id) enrolled, COALESCE(SUM(en.attended = 1), 0) attended FROM trainings t LEFT JOIN training_enrolments en ON en.training_id = t.id`;

export function listTrainings() {
  return db().prepare(`${BASE} GROUP BY t.id ORDER BY t.start_date DESC`).all() as Training[];
}

export function getTraining(id: number) {
  return db().prepare(`${BASE} WHERE t.id = ? GROUP BY t.id`).get(id) as Training | undefined;
}

export function enrolments(trainingId: number) {
  return db().prepare(`SELECT en.id, en.employee_id, e.first_name || ' ' || e.last_name name, e.staff_no, e.job_title, b.name branch, en.attended
    FROM training_enrolments en JOIN employees e ON e.id = en.employee_id JOIN branches b ON b.id = e.branch_id WHERE en.training_id = ? ORDER BY e.first_name`).all(trainingId) as Enrolment[];
}

export function myTrainings(employeeId: number) {
  return db().prepare(`SELECT t.id, t.title, t.start_date, t.end_date, t.venue, en.attended FROM training_enrolments en JOIN trainings t ON t.id = en.training_id
    WHERE en.employee_id = ? ORDER BY t.start_date DESC`).all(employeeId) as { id: number; title: string; start_date: string; end_date: string; venue: string; attended: number | null }[];
}

export function isEnrolled(trainingId: number, employeeId: number) {
  return !!db().prepare("SELECT 1 FROM training_enrolments WHERE training_id = ? AND employee_id = ?").get(trainingId, employeeId);
}
