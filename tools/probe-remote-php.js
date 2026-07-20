const crypto = require("crypto");
const fs = require("fs");
const https = require("https");
const path = require("path");
const posix = path.posix;

const root = path.resolve(__dirname, "..");
const config = JSON.parse(fs.readFileSync(path.join(root, ".vscode", "sftp.json"), "utf8"));
const { Client } = require(
  path.join(
    process.env.USERPROFILE,
    ".vscode",
    "extensions",
    "natizyskunk.sftp-1.16.3",
    "node_modules",
    "ssh2"
  )
);
const token = crypto.randomBytes(24).toString("hex");
const filename = `runtime-probe-${crypto.randomBytes(12).toString("hex")}.php`;
const remoteRoot = posix.normalize(config.remotePath);
const remoteFile = posix.join(remoteRoot, filename);
const localFile = path.join(root, "reports", filename);
const php = `<?php
if (!isset($_GET['t']) || $_GET['t'] !== '${token}') {
    header('HTTP/1.1 404 Not Found');
    exit;
}
header('Content-Type: application/json; charset=UTF-8');
header('Cache-Control: no-store');
echo json_encode(array(
    'version' => PHP_VERSION,
    'versionId' => defined('PHP_VERSION_ID') ? PHP_VERSION_ID : 0,
    'extensions' => array(
        'ctype' => extension_loaded('ctype'),
        'filter' => extension_loaded('filter'),
        'hash' => extension_loaded('hash'),
        'openssl' => extension_loaded('openssl'),
        'mbstring' => extension_loaded('mbstring')
    )
));
`;

function connect() {
  return new Promise((resolve, reject) => {
    const client = new Client();
    client.once("ready", () => resolve(client));
    client.once("error", reject);
    const options = {
      host: config.host,
      port: config.port || 22,
      username: config.username,
      readyTimeout: 20000,
    };
    if (config.password) options.password = config.password;
    client.connect(options);
  });
}

function invoke(target, method, ...args) {
  return new Promise((resolve, reject) =>
    target[method](...args, (error, value) => (error ? reject(error) : resolve(value)))
  );
}

function fetchProbe() {
  return new Promise((resolve, reject) => {
    const request = https.get(
      `https://acusticaspectrum.com/${filename}?t=${token}`,
      { headers: { "User-Agent": "AcusticaSpectrumRuntimeProbe/1.0" }, timeout: 20000 },
      (response) => {
        let body = "";
        response.setEncoding("utf8");
        response.on("data", (chunk) => (body += chunk));
        response.on("end", () => {
          if (response.statusCode !== 200) return reject(new Error(`Probe returned ${response.statusCode}.`));
          try {
            resolve(JSON.parse(body));
          } catch (error) {
            reject(new Error("Probe returned invalid JSON."));
          }
        });
      }
    );
    request.on("timeout", () => request.destroy(new Error("Probe timed out.")));
    request.on("error", reject);
  });
}

(async () => {
  fs.mkdirSync(path.dirname(localFile), { recursive: true });
  fs.writeFileSync(localFile, php);
  const client = await connect();
  let sftp;
  try {
    sftp = await new Promise((resolve, reject) =>
      client.sftp((error, value) => (error ? reject(error) : resolve(value)))
    );
    await invoke(sftp, "fastPut", localFile, remoteFile);
    const result = await fetchProbe();
    fs.writeFileSync(
      path.join(root, "reports", "php-runtime.json"),
      `${JSON.stringify({ generatedAt: new Date().toISOString(), ...result }, null, 2)}\n`
    );
    console.log(`PHP ${result.version}; required extensions available=${
      result.extensions.ctype && result.extensions.filter && result.extensions.hash
    }.`);
  } finally {
    if (sftp) {
      try {
        await invoke(sftp, "unlink", remoteFile);
      } catch (error) {
        console.error("Warning: temporary probe cleanup failed.");
      }
    }
    client.end();
    if (fs.existsSync(localFile)) fs.unlinkSync(localFile);
  }
})().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
