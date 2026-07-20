const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const posix = path.posix;

const root = path.resolve(__dirname, "..");
const configPath = path.join(root, ".vscode", "sftp.json");
const extensionRoot = path.join(
  process.env.USERPROFILE,
  ".vscode",
  "extensions",
  "natizyskunk.sftp-1.16.3",
  "node_modules",
  "ssh2"
);
const { Client } = require(extensionRoot);

const mode = process.argv.includes("--apply") ? "apply" : "probe";
const htaccessArgument = process.argv.indexOf("--htaccess");
const htaccessPath =
  htaccessArgument >= 0
    ? path.resolve(process.argv[htaccessArgument + 1])
    : path.join(root, ".htaccess");
const targets = [
  "prueba.php",
  "prueba2.php",
  "sendemail.php",
  "sendemailensayo.php",
  "enviarensayo.php",
  "mnfv",
];

const config = JSON.parse(fs.readFileSync(configPath, "utf8"));
const remoteRoot = posix.normalize(config.remotePath);
if (!remoteRoot.startsWith("/") || remoteRoot === "/") {
  throw new Error("Unsafe remote root.");
}

function remotePath(relative) {
  const resolved = posix.normalize(posix.join(remoteRoot, relative));
  const prefix = remoteRoot.endsWith("/") ? remoteRoot : `${remoteRoot}/`;
  if (resolved !== remoteRoot && !resolved.startsWith(prefix)) {
    throw new Error(`Remote path escaped configured root: ${relative}`);
  }
  return resolved;
}

function invoke(target, method, ...args) {
  return new Promise((resolve, reject) => {
    target[method](...args, (error, result) =>
      error ? reject(error) : resolve(result)
    );
  });
}

async function optionalLstat(sftp, target) {
  try {
    return await invoke(sftp, "lstat", target);
  } catch (error) {
    if (error.code === 2) return null;
    throw error;
  }
}

async function countTree(sftp, target, stats) {
  if (!stats || !stats.isDirectory()) return stats ? 1 : 0;
  let count = 1;
  for (const entry of await invoke(sftp, "readdir", target)) {
    if (entry.filename === "." || entry.filename === "..") continue;
    const child = posix.join(target, entry.filename);
    const childStats = await optionalLstat(sftp, child);
    count += await countTree(sftp, child, childStats);
  }
  return count;
}

async function removeTree(sftp, target, stats) {
  if (!stats) return;
  if (!stats.isDirectory() || (stats.isSymbolicLink && stats.isSymbolicLink())) {
    await invoke(sftp, "unlink", target);
    return;
  }
  for (const entry of await invoke(sftp, "readdir", target)) {
    if (entry.filename === "." || entry.filename === "..") continue;
    const child = posix.join(target, entry.filename);
    await removeTree(sftp, child, await optionalLstat(sftp, child));
  }
  await invoke(sftp, "rmdir", target);
}

function connect() {
  return new Promise((resolve, reject) => {
    const client = new Client();
    client.on("ready", () => resolve(client));
    client.on("error", reject);
    const options = {
      host: config.host,
      port: config.port || 22,
      username: config.username,
      readyTimeout: 20000,
    };
    if (config.password) options.password = config.password;
    if (config.privateKeyPath) {
      options.privateKey = fs.readFileSync(config.privateKeyPath);
    }
    client.connect(options);
  });
}

(async () => {
  const client = await connect();
  try {
    const sftp = await new Promise((resolve, reject) =>
      client.sftp((error, value) => (error ? reject(error) : resolve(value)))
    );
    const before = [];
    for (const relative of targets) {
      const target = remotePath(relative);
      const stats = await optionalLstat(sftp, target);
      before.push({
        relative,
        exists: Boolean(stats),
        type: stats ? (stats.isDirectory() ? "directory" : "file") : "missing",
        treeEntries:
          stats && mode === "probe" ? await countTree(sftp, target, stats) : null,
      });
    }

    const remoteHtaccess = remotePath(".htaccess");
    const htaccessStats = await optionalLstat(sftp, remoteHtaccess);
    let htaccessBackup = null;
    if (htaccessStats) {
      htaccessBackup = path.join(
        root,
        "source-assets",
        "remote-backups",
        ".htaccess-before-security"
      );
      fs.mkdirSync(path.dirname(htaccessBackup), { recursive: true });
      await invoke(sftp, "fastGet", remoteHtaccess, htaccessBackup);
    }

    if (mode === "apply") {
      if (!fs.existsSync(htaccessPath)) throw new Error("Missing local .htaccess.");
      for (const item of before) {
        if (!item.exists) continue;
        const target = remotePath(item.relative);
        await removeTree(sftp, target, await optionalLstat(sftp, target));
      }
      await invoke(sftp, "fastPut", htaccessPath, remoteHtaccess);
    }

    const after = [];
    for (const relative of targets) {
      after.push({
        relative,
        exists: Boolean(await optionalLstat(sftp, remotePath(relative))),
      });
    }

    let htaccessMatches = null;
    if (mode === "apply") {
      const verifyPath = path.join(root, "reports", ".remote-htaccess-verify");
      await invoke(sftp, "fastGet", remoteHtaccess, verifyPath);
      const digest = (file) =>
        crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");
      htaccessMatches = digest(verifyPath) === digest(htaccessPath);
      fs.unlinkSync(verifyPath);
    }

    const report = {
      generatedAt: new Date().toISOString(),
      mode,
      remoteRoot,
      before,
      after,
      existingHtaccessBackedUp: Boolean(htaccessBackup),
      htaccessBackup: htaccessBackup
        ? path.relative(root, htaccessBackup).replaceAll(path.sep, "/")
        : null,
      htaccessMatches,
    };
    fs.mkdirSync(path.join(root, "reports"), { recursive: true });
    fs.writeFileSync(
      path.join(root, "reports", `remote-security-${mode}.json`),
      `${JSON.stringify(report, null, 2)}\n`
    );
    console.log(
      `${mode}: ${before.filter((item) => item.exists).length} targets present; ` +
        `remote .htaccess ${htaccessStats ? "backed up" : "not present"}` +
        (mode === "apply" ? `; upload verified=${htaccessMatches}` : "")
    );
  } finally {
    client.end();
  }
})().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
