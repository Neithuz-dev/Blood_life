const { spawn } = require("node:child_process");
const path = require("node:path");

const children = [
  spawn(process.execPath, [path.join("scripts", "use-rollup-wasm.cjs")], { stdio: "inherit" }),
];

children[0].once("exit", (code) => {
  if (code !== 0) process.exit(code || 1);
  children.push(
    spawn(process.execPath, ["server.js"], { stdio: "inherit" }),
    spawn(process.execPath, [path.join("node_modules", "vite", "bin", "vite.js")], { stdio: "inherit" }),
  );
});

function stop(signal) {
  for (const child of children) child?.kill(signal);
  process.exit();
}

process.on("SIGINT", () => stop("SIGINT"));
process.on("SIGTERM", () => stop("SIGTERM"));
