import { db } from "../db";
import { DEFAULT_RATES, type StatutoryRates } from "./statutory";

export { calculatePayslip, calculateNssf, calculateTax, DEFAULT_RATES, type StatutoryRates, type PayslipFigures, type PayeBand } from "./statutory";

export function getRates(): StatutoryRates {
  const row = db().prepare("SELECT value FROM settings WHERE key = 'statutory_rates'").get() as { value: string } | undefined;
  return row ? (JSON.parse(row.value) as StatutoryRates) : DEFAULT_RATES;
}

export function saveRates(rates: StatutoryRates) {
  db().prepare("INSERT INTO settings (key, value, updated_at) VALUES ('statutory_rates', ?, datetime('now')) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at").run(JSON.stringify(rates));
}
