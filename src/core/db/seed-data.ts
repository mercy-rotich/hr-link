// Reference data for the demo database. Tumaini SACCO Ltd is fictional.
export const BRANCHES = [
  { name: "Nakuru HQ", town: "Nakuru" },
  { name: "Naivasha", town: "Naivasha" },
  { name: "Eldoret", town: "Eldoret" },
  { name: "Kericho", town: "Kericho" },
  { name: "Nyahururu", town: "Nyahururu" },
  { name: "Molo", town: "Molo" },
];
/** Total staff per branch, in BRANCHES order. Head office staff sit in Nakuru HQ. Sums to 250. */
export const BRANCH_SIZES = [90, 35, 35, 30, 30, 30];

export const DEPARTMENTS = ["Executive", "Human Resources", "Finance", "ICT", "Credit", "Customer Service", "Operations", "Marketing"];

export const FEMALE = ["Grace", "Faith", "Mercy", "Joy", "Esther", "Ruth", "Wanjiku", "Akinyi", "Chebet", "Nyambura", "Achieng", "Jepkosgei", "Mary", "Lucy", "Ann", "Caroline", "Purity", "Brenda", "Sharon", "Diana", "Naomi", "Winnie", "Beatrice", "Agnes", "Janet", "Lilian", "Mwende", "Atieno", "Cherono", "Nekesa", "Zawadi", "Halima", "Rose", "Eunice", "Gladys"];
export const MALE = ["Peter", "Brian", "Kevin", "Daniel", "Samuel", "John", "James", "Dennis", "Collins", "Victor", "Kiprono", "Otieno", "Kamau", "Mutua", "Ochieng", "Kipchumba", "Wafula", "Omondi", "Joseph", "David", "Stephen", "Felix", "Eric", "George", "Paul", "Moses", "Isaac", "Hassan", "Allan", "Martin", "Kibet", "Nyongesa", "Mwangi", "Simon", "Edwin"];
export const SURNAMES = ["Wanjiru", "Otieno", "Chebet", "Kamau", "Mwangi", "Kiprono", "Achieng", "Njoroge", "Wambui", "Kiptoo", "Ouma", "Mutiso", "Koech", "Langat", "Kariuki", "Odhiambo", "Wekesa", "Rotich", "Mutai", "Njeri", "Kimani", "Ndungu", "Omondi", "Cheruiyot", "Barasa", "Muthoni", "Kosgei", "Owino", "Gitau", "Korir", "Nyaga", "Ruto", "Onyango", "Kirui", "Maina", "Juma", "Wairimu", "Sang", "Macharia", "Too"];
export const BANKS = ["Co-operative Bank", "Equity Bank", "KCB Bank", "Family Bank", "NCBA Bank"];

/** Monthly basic salary in shillings for each job title. */
export const JOBS: Record<string, { dept: string; salary: number }> = {
  "Chief Executive Officer": { dept: "Executive", salary: 450_000 },
  "HR Manager": { dept: "Human Resources", salary: 220_000 },
  "HR Officer": { dept: "Human Resources", salary: 85_000 },
  "Finance Manager": { dept: "Finance", salary: 230_000 },
  "Accountant": { dept: "Finance", salary: 110_000 },
  "Accounts Assistant": { dept: "Finance", salary: 55_000 },
  "ICT Manager": { dept: "ICT", salary: 200_000 },
  "Systems Administrator": { dept: "ICT", salary: 95_000 },
  "Operations Manager": { dept: "Operations", salary: 210_000 },
  "Operations Officer": { dept: "Operations", salary: 65_000 },
  "Marketing Manager": { dept: "Marketing", salary: 180_000 },
  "Branch Manager": { dept: "Operations", salary: 160_000 },
  "Credit Supervisor": { dept: "Credit", salary: 110_000 },
  "Customer Service Supervisor": { dept: "Customer Service", salary: 90_000 },
  "Credit Officer": { dept: "Credit", salary: 70_000 },
  "Customer Service Officer": { dept: "Customer Service", salary: 45_000 },
  "Teller": { dept: "Customer Service", salary: 42_000 },
  "Marketing Officer": { dept: "Marketing", salary: 55_000 },
  "Driver": { dept: "Operations", salary: 32_000 },
  "Office Assistant": { dept: "Operations", salary: 24_000 },
};

export const GOALS: Record<string, string> = {
  "Credit Officer": "1. Appraise and disburse KES 18M in member loans. 2. Keep portfolio at risk (PAR 30) below 5%. 3. Recruit 40 new borrowing members.",
  "Customer Service Officer": "1. Serve members within 10 minutes on average. 2. Resolve 95% of complaints within 48 hours. 3. Grow mobile banking sign-ups by 20%.",
  "Teller": "1. Zero cash shortages for the period. 2. Process transactions within 3 minutes on average. 3. Cross-sell 15 savings products.",
  default: "1. Deliver all assigned duties on time and to standard. 2. Complete at least one training programme. 3. Contribute one process improvement idea.",
};

export const LEAVE_TYPES = [
  { name: "Annual", days: 21, calendar: 0, description: "21 working days a year (Employment Act, s.28)." },
  { name: "Sick", days: 14, calendar: 0, description: "7 days full pay, then 7 days half pay, with a medical certificate." },
  { name: "Maternity", days: 90, calendar: 1, description: "Three months (90 calendar days) with full pay." },
  { name: "Paternity", days: 14, calendar: 1, description: "Two weeks (14 calendar days) with full pay." },
  { name: "Compassionate", days: 5, calendar: 0, description: "For bereavement or a family emergency." },
];

export const LEAVE_REASONS = ["Family visit upcountry", "Rest and personal matters", "Wedding preparations", "Child's school closing day", "Travel to Mombasa with family", "Attending a funeral", "Medical appointment and rest", "Personal development course"];
