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
const remoteRoot = posix.normalize(config.remotePath);
const files = [
  "contacto/contact.php",
  "contacto/easy_contact/inc/security.php",
  "contacto/easy_contact/inc/process.php",
  "contacto/easy_contact/inc/config.php",
  "contacto/easy_contact/inc/autoresponder.php",
  "contacto/easy_contact/inc/form.php",
  "contacto/easy_contact/inc/class/EasyContact.class.php",
  "contacto/easy_contact/vendor/phpmailer/src/Exception.php",
  "contacto/easy_contact/vendor/phpmailer/src/PHPMailer.php",
  "contacto/easy_contact/vendor/phpmailer/src/SMTP.php",
  "contacto/easy_contact/vendor/phpmailer/LICENSE",
  "ensayo/contacto/contact.php",
  "ensayo/contacto/easy_contact/inc/process.php",
  "ensayo/contacto/easy_contact/inc/config.php",
  "ensayo/contacto/easy_contact/inc/autoresponder.php",
  "ensayo/contacto/easy_contact/inc/form.php",
];
const obsoleteFiles = [
  "contacto/easy_contact/inc/class/class.phpmailer.php",
  "contacto/easy_contact/inc/class/class.smtp.php",
  "contacto/easy_contact/inc/class/PHPMailerAutoload.php",
  "ensayo/contacto/easy_contact/inc/class/class.phpmailer.php",
  "ensayo/contacto/easy_contact/inc/class/class.smtp.php",
  "ensayo/contacto/easy_contact/inc/class/PHPMailerAutoload.php",
  "ensayo/contacto/easy_contact/inc/class/EasyContact.class.php",
];
const endpoints = [
  "/contacto/contact.php",
  "/ensayo/contacto/contact.php",
];

if (!remoteRoot.startsWith("/") || remoteRoot === "/") throw new Error("Unsafe remote root.");

function remotePath(relative) {
  const resolved = posix.normalize(posix.join(remoteRoot, relative));
  const prefix = remoteRoot.endsWith("/") ? remoteRoot : `${remoteRoot}/`;
  if (!resolved.startsWith(prefix)) throw new Error(`Remote path escaped root: ${relative}`);
  return resolved;
}

function invoke(target, method, ...args) {
  return new Promise((resolve, reject) => {
    target[method](...args, (error, value) => (error ? reject(error) : resolve(value)));
  });
}

async function exists(sftp, target) {
  try {
    await invoke(sftp, "lstat", target);
    return true;
  } catch (error) {
    if (error.code === 2) return false;
    throw error;
  }
}

async function ensureRemoteDirectory(sftp, directory) {
  if (directory === remoteRoot || (await exists(sftp, directory))) return;
  await ensureRemoteDirectory(sftp, posix.dirname(directory));
  await invoke(sftp, "mkdir", directory);
}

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
    if (config.privateKeyPath) options.privateKey = fs.readFileSync(config.privateKeyPath);
    client.connect(options);
  });
}

function request(method, requestPath, body = "", cookie = "") {
  return new Promise((resolve, reject) => {
    const headers = { "User-Agent": "AcusticaSpectrumSecurityCheck/1.0" };
    if (cookie) headers.Cookie = cookie;
    if (body) {
      headers["Content-Type"] = "application/x-www-form-urlencoded";
      headers["Content-Length"] = Buffer.byteLength(body);
    }
    const req = https.request(
      {
        hostname: "acusticaspectrum.com",
        port: 443,
        path: requestPath,
        method,
        headers,
        timeout: 20000,
      },
      (response) => {
        let content = "";
        response.setEncoding("utf8");
        response.on("data", (chunk) => (content += chunk));
        response.on("end", () =>
          resolve({ status: response.statusCode, headers: response.headers, content })
        );
      }
    );
    req.on("timeout", () => req.destroy(new Error("HTTP verification timed out.")));
    req.on("error", reject);
    req.end(body);
  });
}

async function verifyEndpoint(endpoint) {
  const getResponse = await request("GET", endpoint);
  const tokenMatch = getResponse.content.match(/name="csrf_token"\s+value="([a-f0-9]{64})"/i);
  const cookieHeader = getResponse.headers["set-cookie"] || [];
  const cookie = cookieHeader.map((value) => value.split(";", 1)[0]).join("; ");
  const getValid =
    getResponse.status === 200 &&
    Boolean(tokenMatch) &&
    getResponse.content.includes('name="company_website"') &&
    !/Fatal error|Parse error|Warning:/i.test(getResponse.content);
  if (!getValid) throw new Error(`GET verification failed for ${endpoint}.`);

  const body = new URLSearchParams({
    csrf_token: tokenMatch[1],
    company_website: "bot.example",
    fullname: "Security Check",
    email: "security-check@example.com",
    telephone: "5555670878",
    subject: "Security Check",
    message: "This message must not be sent.",
  }).toString();
  const postResponse = await request("POST", endpoint, body, cookie);
  const postValid =
    postResponse.status === 200 &&
    /La sesi.n del formulario expir./i.test(postResponse.content) &&
    !/Fatal error|Parse error|Warning:/i.test(postResponse.content);
  if (!postValid) throw new Error(`Protected POST verification failed for ${endpoint}.`);
  return { endpoint, getStatus: getResponse.status, protectedPostStatus: postResponse.status };
}

(async () => {
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  const backupRoot = path.join(root, "source-assets", "remote-backups", `forms-${timestamp}`);
  const backedUp = [];
  const created = [];
  const obsoleteBackedUp = [];
  const deleted = [];
  let client;
  let sftp;
  try {
    client = await connect();
    sftp = await new Promise((resolve, reject) =>
      client.sftp((error, value) => (error ? reject(error) : resolve(value)))
    );
    for (const relative of files) {
      const remote = remotePath(relative);
      const local = path.join(root, relative);
      if (await exists(sftp, remote)) {
        const backup = path.join(backupRoot, relative);
        fs.mkdirSync(path.dirname(backup), { recursive: true });
        await invoke(sftp, "fastGet", remote, backup);
        backedUp.push(relative);
      } else {
        created.push(relative);
      }
      await ensureRemoteDirectory(sftp, posix.dirname(remote));
      await invoke(sftp, "fastPut", local, remote);
    }

    const verification = [];
    for (const endpoint of endpoints) verification.push(await verifyEndpoint(endpoint));

    for (const relative of obsoleteFiles) {
      const remote = remotePath(relative);
      if (!(await exists(sftp, remote))) continue;
      const backup = path.join(backupRoot, relative);
      fs.mkdirSync(path.dirname(backup), { recursive: true });
      await invoke(sftp, "fastGet", remote, backup);
      obsoleteBackedUp.push(relative);
      await invoke(sftp, "unlink", remote);
      deleted.push(relative);
    }

    const verificationAfterCleanup = [];
    for (const endpoint of endpoints) {
      verificationAfterCleanup.push(await verifyEndpoint(endpoint));
    }
    client.end();
    client = null;

    const report = {
      generatedAt: new Date().toISOString(),
      deployed: files,
      backedUp,
      created,
      deleted,
      obsoleteBackedUp,
      backupRoot: path.relative(root, backupRoot).replaceAll(path.sep, "/"),
      verification,
      verificationAfterCleanup,
      rolledBack: false,
    };
    fs.mkdirSync(path.join(root, "reports"), { recursive: true });
    fs.writeFileSync(
      path.join(root, "reports", "remote-form-security.json"),
      `${JSON.stringify(report, null, 2)}\n`
    );
    console.log(
      `${files.length} form files deployed; ${deleted.length} obsolete files deleted; ${verification.length} endpoints verified twice.`
    );
  } catch (error) {
    if (client) client.end();
    const rollbackClient = await connect();
    try {
      const rollbackSftp = await new Promise((resolve, reject) =>
        rollbackClient.sftp((sftpError, value) =>
          sftpError ? reject(sftpError) : resolve(value)
        )
      );
      for (const relative of backedUp) {
        await ensureRemoteDirectory(rollbackSftp, posix.dirname(remotePath(relative)));
        await invoke(
          rollbackSftp,
          "fastPut",
          path.join(backupRoot, relative),
          remotePath(relative)
        );
      }
      for (const relative of created) {
        const remote = remotePath(relative);
        if (await exists(rollbackSftp, remote)) await invoke(rollbackSftp, "unlink", remote);
      }
      for (const relative of obsoleteBackedUp) {
        await ensureRemoteDirectory(rollbackSftp, posix.dirname(remotePath(relative)));
        await invoke(
          rollbackSftp,
          "fastPut",
          path.join(backupRoot, relative),
          remotePath(relative)
        );
      }
    } finally {
      rollbackClient.end();
    }
    throw new Error(`${error.message} Changes were rolled back.`);
  }
})().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
