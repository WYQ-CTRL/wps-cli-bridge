
#!/usr/bin/env node

const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");

function findWpsCli() {
  // Allow users to specify the executable explicitly.
  if (process.env.WPS_CLI_PATH) {
    return process.env.WPS_CLI_PATH;
  }

  // First try PATH.
  const where = spawnSync("where.exe", ["cli-anything-wps"], {
    encoding: "utf8",
    windowsHide: true
  });

  if (where.status === 0 && where.stdout.trim()) {
    return where.stdout.trim().split(/\r?\n/)[0].trim();
  }

  // Search the current user's local Python Scripts directories.
  const localAppData = process.env.LOCALAPPDATA;

  if (localAppData) {
    const pythonRoot = path.join(localAppData, "Python");

    if (fs.existsSync(pythonRoot)) {
      for (const folder of fs.readdirSync(pythonRoot)) {
        const candidate = path.join(
          pythonRoot,
          folder,
          "Scripts",
          "cli-anything-wps.exe"
        );

        if (fs.existsSync(candidate)) {
          return candidate;
        }
      }
    }
  }

  return null;
}

if (process.platform !== "win32") {
  console.error(
    "wps-cli-bridge requires Windows and a local WPS Office installation."
  );
  process.exit(1);
}

const cli = findWpsCli();

if (!cli) {
  console.error("Cannot find cli-anything-wps.");
  console.error(
    "Install it with: python -m pip install -e D:\\harness-anything-master"
  );
  console.error(
    "Or set WPS_CLI_PATH to the full path of cli-anything-wps.exe."
  );
  process.exit(1);
}

const result = spawnSync(cli, process.argv.slice(2), {
  stdio: "inherit",
  windowsHide: true
});

if (result.error) {
  console.error("Failed to start cli-anything-wps:", result.error.message);
  process.exit(1);
}

process.exit(result.status === null ? 1 : result.status);
