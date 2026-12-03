import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";

const root = process.cwd();
const output = join(root, "site");
const pnpm = process.platform === "win32" ? "pnpm.cmd" : "pnpm";
const npm = process.platform === "win32" ? "npm.cmd" : "npm";

const themes = [
  { directory: join(root, "sites", "entropic"), mount: "", installer: [pnpm, ["install", "--frozen-lockfile"]], runner: pnpm },
  { directory: join(root, "sites", "design-photography-portfolio"), mount: "design-photography-portfolio", installer: [npm, ["ci"]], runner: npm },
  { directory: join(root, "sites", "grunge"), mount: "grunge", installer: [npm, ["ci"]], runner: npm },
  { directory: join(root, "sites", "self-esteem"), mount: "self-esteem", installer: [npm, ["ci"]], runner: npm },
  { directory: join(root, "sites", "token-template"), mount: "token-template", installer: [npm, ["install", "--no-package-lock"]], runner: npm },
  { directory: join(root, "sites", "swissfolio"), mount: "swissfolio", installer: [npm, ["ci"]], runner: npm }
];

function run(command, args, cwd) {
  execFileSync(command, args, { cwd, stdio: "inherit" });
}

rmSync(output, { recursive: true, force: true });
mkdirSync(output, { recursive: true });

for (const theme of themes) {
  const [installer, installArgs] = theme.installer;
  run(installer, installArgs, theme.directory);
  run(theme.runner, ["exec", "astro", "build"], theme.directory);
  cpSync(join(theme.directory, "dist"), theme.mount ? join(output, theme.mount) : output, {
    recursive: true
  });
}

writeFileSync(join(output, ".nojekyll"), "");
