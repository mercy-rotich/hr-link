// Deletes the demo database. It is rebuilt with fresh demo data on the next page load.
import fs from "node:fs";
for (const f of ["data/hr-link.db", "data/hr-link.db-wal", "data/hr-link.db-shm"]) fs.rmSync(f, { force: true });
console.log("Demo database removed. Start the app and it will be re-created with fresh demo data.");
