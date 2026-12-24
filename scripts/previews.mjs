/**
 * Retakes the link preview images in public/og from the running site, so they always
 * match the real opening sheets. Start the site first, then:
 *
 *   npm run previews            uses http://localhost:3000
 *   npm run previews -- <url>   uses another address
 *
 * Needs Chrome. Set CHROME to its path if it isn't in the usual place.
 */
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const site = process.argv[2] ?? "http://localhost:3000";
const slugs = [...readFileSync("src/data/projects.ts", "utf8").matchAll(/slug: "(.+?)"/g)].map((m) => m[1]);
const pages = [{ name: "home", path: "/" }, ...slugs.map((slug) => ({ name: slug, path: `/work/${slug}` }))];

const chromePath = [
  process.env.CHROME,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
].find((p) => p && existsSync(p));
if (!chromePath) throw new Error("Chrome not found. Set CHROME to its path.");

const css = `
  div.no-print, nextjs-portal, header > :last-child, main a { display: none !important; }
  main > section:first-of-type { min-height: 100vh !important; padding-bottom: 3.25rem !important; }
  main > section:first-of-type .head-2 { font-size: 2.55rem !important; max-width: 60rem !important; }
  main > section:first-of-type [data-clear] { max-width: 62rem !important; }
  body.is-home header, body.is-home [data-clear] ~ [data-clear] { display: none !important; }
  body.is-home main > section:first-of-type { --name-cap: 15.75rem !important; padding-top: 3.5rem !important; }
  body.is-home main > section:first-of-type > div { display: block !important; }
  body.is-home h1 { width: fit-content; font-size: 3.9rem !important; white-space: nowrap; }
  main p { text-wrap: balance !important; }
`;

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const profile = mkdtempSync(join(tmpdir(), "previews-"));
const port = 9400 + Math.floor(Math.random() * 400);
const chrome = spawn(chromePath, [
  "--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`,
  "--hide-scrollbars", "--no-first-run", "about:blank",
], { stdio: "ignore" });

try {
  let tab;
  for (let i = 0; i < 60 && !tab; i++) {
    await wait(150);
    tab = await fetch(`http://127.0.0.1:${port}/json/list`).then((r) => r.json()).then((t) => t.find((x) => x.type === "page")).catch(() => null);
  }
  const socket = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((r) => (socket.onopen = r));
  let id = 0;
  const waiting = new Map();
  socket.onmessage = (m) => {
    const d = JSON.parse(m.data);
    waiting.get(d.id)?.(d.result);
  };
  const send = (method, params = {}) => new Promise((r) => {
    waiting.set(++id, r);
    socket.send(JSON.stringify({ id, method, params }));
  });
  const run = (expression) => send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true }).then((r) => r.result.value);

  await send("Emulation.setDeviceMetricsOverride", { width: 1200, height: 630, deviceScaleFactor: 1, mobile: false });
  await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
  await send("Page.enable");
  await send("Page.addScriptToEvaluateOnNewDocument", {
    source: `localStorage.setItem("lamp", "day");
      document.addEventListener("DOMContentLoaded", () => {
        document.body.classList.toggle("is-home", location.pathname === "/");
        document.head.append(Object.assign(document.createElement("style"), { textContent: ${JSON.stringify(css)} }));
      });`,
  });

  for (const page of pages) {
    await send("Page.navigate", { url: site + page.path });
    let ready = false;
    for (let i = 0; i < 100 && !ready; i++) {
      await wait(150);
      ready = await run(`document.readyState === "complete" && !!document.querySelector('[data-engraved="yes"]')`);
    }
    if (!ready) throw new Error(`${page.path} never finished drawing`);
    await run(`window.dispatchEvent(new Event("resize"))`);
    await wait(500);
    const shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 84 });
    const file = `public/og/${page.name}.jpg`;
    writeFileSync(file, Buffer.from(shot.data, "base64"));
    console.log(file, Math.round(Buffer.from(shot.data, "base64").length / 1024), "KB");
  }
  socket.close();
} finally {
  chrome.kill();
  await wait(400);
  rmSync(profile, { recursive: true, force: true, maxRetries: 5 });
}
