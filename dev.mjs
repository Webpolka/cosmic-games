// Starts the Python HTTP server described in README section 6 (Option B):
//   python3 -m http.server 8000
// from the repository root, then opens http://localhost:8000/ in the default browser.
// No dependencies: uses only Node.js built-ins.
import { spawn } from "node:child_process";
import { createServer } from "node:net";

const HOST = "localhost";
const PORT = 8000;
const URL = `http://${HOST}:${PORT}/`;

// On Windows the Python launcher is `python`/`py`; everywhere else `python3` (per README).
const pythonCmd = process.platform === "win32" ? "py" : "python3";
const pythonArgs =
  process.platform === "win32" ? ["-3", "-m", "http.server", String(PORT)] : ["-m", "http.server", String(PORT)];

function isPortFree(port) {
  return new Promise((resolve) => {
    const probe = createServer();
    probe.once("error", () => resolve(false));
    probe.once("listening", () => probe.close(() => resolve(true)));
    probe.listen(port, HOST);
  });
}

function openBrowser(url) {
  const cmd =
    process.platform === "darwin" ? "open" : process.platform === "win32" ? "cmd" : "xdg-open";
  const args = process.platform === "win32" ? ["/c", "start", "", url] : [url];
  try {
    const child = spawn(cmd, args, { stdio: "ignore", detached: true });
    child.unref();
  } catch {
    // Browser opening is best-effort; the URL is printed below.
    console.log(`Open in your browser: ${url}`);
  }
}

async function waitForServer(retries = 50) {
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(URL, { method: "HEAD" });
      if (res.ok) return true;
    } catch {
      // Server not up yet.
    }
    await new Promise((r) => setTimeout(r, 200));
  }
  return false;
}

if (!(await isPortFree(PORT))) {
  console.error(`Port ${PORT} is already in use -- is a server already running at ${URL}?`);
  console.error("Opening it in your browser instead of starting a second one.");
  openBrowser(URL);
  process.exit(1);
}

console.log(`Starting Python HTTP server in the repository root: ${pythonCmd} -m http.server ${PORT}`);
const server = spawn(pythonCmd, pythonArgs, { stdio: "inherit" });

server.on("error", (err) => {
  console.error(`Failed to start Python (${pythonCmd}): ${err.message}`);
  console.error("Make sure Python 3 is installed and available on PATH (see README section 6).");
  process.exit(1);
});

server.on("exit", (code) => {
  if (code !== null && code !== 0) process.exit(code);
});

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => {
    server.kill(signal);
    setTimeout(() => process.exit(0), 300).unref();
  });
}

// Safety net: if this wrapper exits for any other reason, do not leave the Python server orphaned.
process.on("exit", () => {
  try {
    server.kill();
  } catch {
    // Already gone.
  }
});

if (await waitForServer()) {
  console.log(`Server ready at ${URL}`);
  openBrowser(URL);
} else {
  console.error(`Server did not respond at ${URL} -- opening the browser anyway.`);
  openBrowser(URL);
}
