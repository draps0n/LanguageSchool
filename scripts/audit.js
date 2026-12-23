const { spawnSync } = require("node:child_process");

const directories = process.argv.slice(2);
const blocking = ["high", "critical"];
let failed = false;

for (const directory of directories) {
  const { stdout, stderr } = spawnSync("npm", ["audit", "--json"], {
    cwd: directory,
    encoding: "utf8",
    maxBuffer: 32 * 1024 * 1024,
  });

  let report;
  try {
    report = JSON.parse(stdout);
  } catch {
    report = {};
  }

  if (!report.vulnerabilities) {
    console.log(`::error::npm audit failed in ${directory}`);
    console.log(report.message || stderr);
    failed = true;
    continue;
  }

  const found = Object.values(report.vulnerabilities);
  console.log(`${directory}: ${found.length} vulnerable packages`);

  for (const { name, severity, fixAvailable } of found) {
    const isBlocking = blocking.includes(severity);
    const fix = fixAvailable ? "fix available" : "no fix available";
    console.log(
      `::${isBlocking ? "error" : "warning"} title=npm audit (${directory})::${name}: ${severity}, ${fix}`
    );
    failed ||= isBlocking;
  }
}

process.exit(failed ? 1 : 0);
