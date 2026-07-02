import fs from "fs";
import path from "path";
import postgres from "postgres";
import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
dotenv.config();

const url = process.env.DATABASE_URL || process.env.MONGODB_URI;
if (!url) { console.error("Missing DATABASE_URL in .env.local"); process.exit(1); }
const local = /localhost|127\.0\.0\.1/.test(url);
const sql = postgres(url, { ssl: local ? false : "require", prepare: false });

const ddl = fs.readFileSync(path.join(process.cwd(), "scripts", "schema.sql"), "utf8");
try {
  await sql.unsafe(ddl);
  console.log("✓ Schema applied to the database");
} catch (e) {
  console.error("Schema push failed:", e.message);
  process.exit(1);
} finally {
  await sql.end();
}
