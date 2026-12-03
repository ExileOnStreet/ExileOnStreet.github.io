import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const output = join(root, "site");
const sites = JSON.parse(readFileSync(join(root, "sites.json"), "utf8"));

const only = process.argv.slice(2);
const unknown = only.filter((id) => !sites.some((entry) => entry.id === id));
if (unknown.length > 0) {
  console.error(`Unknown site id(s): ${unknown.join(", ")}`);
  process.exit(1);
}
const selected = only.length > 0 ? sites.filter((entry) => only.includes(entry.id)) : sites;

function run(command, args, cwd) {
  console.log(`\n> ${command} ${args.join(" ")}  (${cwd})`);
  // Windows can only spawn the npm/pnpm .cmd shims through a shell.
  const result = spawnSync(command, args, { cwd, stdio: "inherit", shell: process.platform === "win32" });
  if (result.status !== 0) {
    throw new Error(`${command} ${args.join(" ")} failed in ${cwd}`);
  }
}

function installArgs(entry, directory) {
  if (entry.packageManager === "pnpm") {
    return ["install", "--frozen-lockfile"];
  }
  return existsSync(join(directory, "package-lock.json")) ? ["ci"] : ["install", "--no-package-lock"];
}

rmSync(output, { recursive: true, force: true });
mkdirSync(output, { recursive: true });

for (const entry of selected) {
  const directory = join(root, entry.dir);
  run(entry.packageManager, installArgs(entry, directory), directory);
  run(entry.packageManager, ["exec", "astro", "build"], directory);
  cpSync(join(directory, "dist"), entry.mount ? join(output, entry.mount) : output, { recursive: true });
}

writeFileSync(join(output, ".nojekyll"), "");
