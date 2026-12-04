import { spawn } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import http from "node:http";
import net from "node:net";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const sites = JSON.parse(readFileSync(join(root, "sites.json"), "utf8"));
const proxyPort = Number(process.env.PORT ?? 4321);

const only = process.argv.slice(2);
const unknown = only.filter((id) => !sites.some((entry) => entry.id === id));
if (unknown.length > 0) {
  console.error(`Unknown site id(s): ${unknown.join(", ")}`);
  process.exit(1);
}
const selected = only.length > 0 ? sites.filter((entry) => only.includes(entry.id)) : sites;

const targets = [];
const children = [];

function astroBin(directory) {
  const manifest = join(directory, "node_modules", "astro", "package.json");
  if (!existsSync(manifest)) {
    return null;
  }
  const { bin } = JSON.parse(readFileSync(manifest, "utf8"));
  return join(directory, "node_modules", "astro", typeof bin === "string" ? bin : bin.astro);
}

function prefixLines(stream, label, onLine) {
  let buffer = "";
  stream.setEncoding("utf8");
  stream.on("data", (chunk) => {
    buffer += chunk;
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop();
    for (const line of lines) {
      onLine(line);
      console.log(`${label} ${line}`);
    }
  });
}

selected.forEach((entry, index) => {
  const directory = join(root, entry.dir);
  const bin = astroBin(directory);
  if (!bin) {
    const install = entry.packageManager === "pnpm" ? "pnpm install" : "npm ci";
    console.error(`[${entry.id}] skipped: dependencies missing, run \`${install}\` in ${entry.dir}`);
    return;
  }
  const target = { id: entry.id, prefix: entry.mount ? `/${entry.mount}` : "", port: proxyPort + 1 + index };
  targets.push(target);

  const child = spawn(process.execPath, [bin, "dev", "--port", String(target.port)], {
    cwd: directory,
    stdio: ["ignore", "pipe", "pipe"],
  });
  children.push(child);
  const label = `[${entry.id}]`;
  // Astro moves to the next free port when the requested one is taken.
  const trackPort = (line) => {
    const match = line.replace(/\x1b\[[0-9;]*m/g, "").match(/Local\s+http:\/\/localhost:(\d+)/);
    if (match) {
      target.port = Number(match[1]);
    }
  };
  prefixLines(child.stdout, label, trackPort);
  prefixLines(child.stderr, label, trackPort);
  child.on("exit", (code) => console.log(`${label} exited with code ${code}`));
});

// The root site's empty prefix matches every path, so it must be tried last.
targets.sort((a, b) => b.prefix.length - a.prefix.length);

function targetFor(url) {
  const path = url.split("?")[0];
  return targets.find((target) => !target.prefix || path === target.prefix || path.startsWith(`${target.prefix}/`));
}

const siteCookie = "dev-all-site";

function isDocument(req) {
  const dest = req.headers["sec-fetch-dest"];
  return dest ? dest === "document" : (req.headers.accept ?? "").includes("text/html");
}

function routeRequest(req) {
  const byPath = targetFor(req.url);
  if (isDocument(req) || byPath?.prefix) {
    return byPath;
  }
  // Astro 5/6 serve dev modules (/@vite/client, /src/...) from "/" whatever the site's base,
  // so send them to the site of the page that loaded them.
  const referer = req.headers.referer ? targetFor(new URL(req.headers.referer).pathname) : undefined;
  if (referer?.prefix) {
    return referer;
  }
  const cookie = (req.headers.cookie ?? "").match(new RegExp(`(?:^|;\\s*)${siteCookie}=([^;]+)`));
  return targets.find((target) => target.id === cookie?.[1]) ?? byPath;
}

const proxy = http.createServer((req, res) => {
  const target = routeRequest(req);
  if (!target) {
    res.writeHead(404).end("No dev server for this path\n");
    return;
  }
  const upstream = http.request(
    { host: "localhost", port: target.port, method: req.method, path: req.url, headers: req.headers },
    (response) => {
      const headers = [...response.rawHeaders];
      if (isDocument(req)) {
        headers.push("Set-Cookie", `${siteCookie}=${target.id}; Path=/; SameSite=Lax`);
      }
      res.writeHead(response.statusCode, headers);
      response.pipe(res);
    },
  );
  upstream.on("error", () => {
    if (!res.headersSent) {
      res.writeHead(502, { "content-type": "text/plain" });
    }
    res.end(`Dev server on port ${target.port} is not ready yet; reload in a moment.\n`);
  });
  req.pipe(upstream);
});

function fetchText(port, path) {
  return new Promise((resolve) => {
    http
      .get({ host: "localhost", port, path }, (res) => {
        let body = "";
        res.setEncoding("utf8");
        res.on("data", (chunk) => {
          body += chunk;
        });
        res.on("end", () => resolve(body));
      })
      .on("error", () => resolve(""));
  });
}

const tokens = new Map();

async function targetForToken(token) {
  if (!tokens.has(token)) {
    await Promise.all(
      targets.map(async (target) => {
        const client = await fetchText(target.port, "/@vite/client");
        const match = client.match(/const wsToken = "([^"]+)"/);
        if (match) {
          tokens.set(match[1], target);
        }
      }),
    );
  }
  return tokens.get(token);
}

proxy.on("upgrade", async (req, socket, head) => {
  let upstream;
  socket.on("error", () => upstream?.destroy());
  // Vite's HMR socket connects to "/" whatever the site's base, so route it by the server's token.
  const token = new URL(req.url, "http://localhost").searchParams.get("token");
  const target = (token && (await targetForToken(token))) || targetFor(req.url);
  if (!target) {
    socket.destroy();
    return;
  }
  upstream = net.connect(target.port, "localhost", () => {
    const headers = [];
    for (let i = 0; i < req.rawHeaders.length; i += 2) {
      headers.push(`${req.rawHeaders[i]}: ${req.rawHeaders[i + 1]}`);
    }
    upstream.write(`${req.method} ${req.url} HTTP/${req.httpVersion}\r\n${headers.join("\r\n")}\r\n\r\n`);
    upstream.write(head);
    upstream.pipe(socket).pipe(upstream);
  });
  upstream.on("error", () => socket.destroy());
});

proxy.listen(proxyPort, () => {
  console.log(`\nAll sites: http://localhost:${proxyPort}/`);
  for (const entry of selected) {
    console.log(`  ${entry.id}: http://localhost:${proxyPort}/${entry.mount ? `${entry.mount}/` : ""}`);
  }
  console.log("");
});

function shutdown() {
  for (const child of children) {
    child.kill();
  }
  proxy.close();
  process.exit(0);
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
