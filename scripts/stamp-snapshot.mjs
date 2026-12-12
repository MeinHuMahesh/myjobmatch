import fs from "node:fs";
import path from "node:path";

const dataDir = path.join(process.cwd(), "public", "data");
const jobsPath = path.join(dataDir, "jobs.json");
const metaPath = path.join(dataDir, "meta.json");

if (!fs.existsSync(jobsPath)) {
  throw new Error(`Missing snapshot: ${jobsPath}`);
}

const generatedAt = new Date().toISOString();

const snapshot = JSON.parse(fs.readFileSync(jobsPath, "utf8"));
snapshot.generatedAt = generatedAt;
fs.writeFileSync(jobsPath, `${JSON.stringify(snapshot, null, 2)}\n`, "utf8");

if (fs.existsSync(metaPath)) {
  const meta = JSON.parse(fs.readFileSync(metaPath, "utf8"));
  meta.generatedAt = generatedAt;
  fs.writeFileSync(metaPath, `${JSON.stringify(meta, null, 2)}\n`, "utf8");
}

console.log(`Stamped snapshot generatedAt=${generatedAt}.`);
