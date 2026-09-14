import { spawn } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { parseArgs } from "node:util";

const [nodeMajor, nodeMinor] = process.versions.node.split(".").map(Number);
if (nodeMajor < 22 || (nodeMajor === 22 && nodeMinor < 19)) {
  throw new Error("Lighthouse requires Node.js >=22.19.0.");
}

const { values } = parseArgs({
  options: {
    url: { type: "string", default: "http://127.0.0.1:8787/" },
    runs: { type: "string", default: "3" },
    output: { type: "string", default: `output/lighthouse/${new Date().toISOString().replace(/[:.]/g, "-")}` },
  },
});
const runs = Number(values.runs);
if (!Number.isInteger(runs) || runs < 1 || runs > 10) throw new Error("--runs must be between 1 and 10");
if (!["http:", "https:"].includes(new URL(values.url).protocol)) throw new Error("--url must use HTTP or HTTPS");
const directory = resolve(values.output);
await mkdir(directory, { recursive: true });
const cli = createRequire(import.meta.url).resolve("lighthouse/cli/index.js");
const results = [];
const categories = ["performance", "accessibility", "best-practices", "seo"];

for (const profile of ["mobile", "desktop"]) {
  for (let run = 1; run <= runs; run++) {
    const prefix = resolve(directory, `${profile}-${run}`);
    console.log(`Lighthouse ${profile} ${run}/${runs}: ${values.url}`);
    const args = [
      cli, values.url, "--quiet", "--chrome-flags=--headless",
      "--only-categories=performance,accessibility,best-practices,seo",
      "--output=json", "--output=html", `--output-path=${prefix}`,
      ...(profile === "desktop" ? ["--preset=desktop"] : []),
    ];
    await new Promise((done, reject) => {
      const child = spawn(process.execPath, args, { stdio: "inherit" });
      child.on("error", reject);
      child.on("exit", (code) => code === 0 ? done() : reject(new Error(`Lighthouse exited ${code}`)));
    });
    const report = JSON.parse(await readFile(`${prefix}.report.json`, "utf8"));
    if (report.runtimeError) throw new Error(report.runtimeError.message);
    const scores = Object.fromEntries(categories.map((name) => {
      const score = report.categories[name]?.score;
      if (typeof score !== "number") throw new Error(`Missing Lighthouse score: ${name}`);
      return [name, score * 100];
    }));
    const result = { profile, run, scores, version: report.lighthouseVersion, node: process.version, report: `${prefix}.report.html` };
    results.push(result);
    console.log(JSON.stringify(result));
    await writeFile(resolve(directory, "summary.json"), `${JSON.stringify(results, null, 2)}\n`);
  }
}

const passed = results.every((result) => Object.values(result.scores).every((score) => score === 100));
console.log(passed ? "All four categories scored 100 in every run." : "Lighthouse target not met; inspect the saved reports.");
process.exitCode = passed ? 0 : 1;
