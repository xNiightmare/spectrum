const fs = require("fs");
const https = require("https");
const path = require("path");
const posix = path.posix;

const root = path.resolve(__dirname, "..");
const config = JSON.parse(fs.readFileSync(path.join(root, ".vscode", "sftp.json"), "utf8"));
const { Client } = require(path.join(
  process.env.USERPROFILE,
  ".vscode",
  "extensions",
  "natizyskunk.sftp-1.16.3",
  "node_modules",
  "ssh2"
));
const remoteRoot = posix.normalize(config.remotePath);
const pages = fs.readdirSync(root).filter((name) => name.endsWith(".html"));
const uploads = [
  ...pages,
  "css/style.css",
  "css/responsive.css",
  "js/script.js",
  "contacto/contact.php",
  "contacto/redi.php",
  "ensayo/contacto/contact.php",
  "ensayo/contacto/easy_contact/inc/config.php",
];
const removals = [
  "css/color-switcher-design.css",
  "css/color-themes/brown-theme.css",
  "css/color-themes/green-theme.css",
  "css/color-themes/olive-theme.css",
  "css/color-themes/orange-theme.css",
  "css/color-themes/purple-theme.css",
  "css/color-themes/redd-color.css",
  "css/color-themes/teal-theme.css",
  "css/color.css",
  "css/hover.css",
  "css/jquery-ui.css",
  "css/jquery.fancybox.min.css",
  "css/jquery.bootstrap-touchspin.css",
  "js/appear.js",
  "js/color-settings.js",
  "js/isotope.js",
  "js/jquery-ui.js",
  "js/jquery.bootstrap-touchspin.js",
  "js/jquery.countdown.js",
  "js/jquery.fancybox.js",
  "js/jquery.paroller.min.js",
  "js/map-script.js",
  "js/sticky.js",
  "js/tilt.jquery.min.js",
  "js/respond.js",
  "contacto/easy_contact/style/dark.css",
  "contacto/easy_contact/style/premium.css",
  "contacto/easy_contact/style/simple.css",
  "contacto/easy_contact/style/style.css",
  "ensayo/contacto/redi.php",
  "css/index.html",
  "ensayo/contact.php",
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

function request(requestPath) {
  return new Promise((resolve, reject) => {
    const req = https.get(
      {
        hostname: "acusticaspectrum.com",
        path: requestPath,
        headers: { "User-Agent": "AcusticaSpectrumFrontendCheck/1.0" },
        timeout: 20000,
      },
      (response) => {
        let content = "";
        response.setEncoding("utf8");
        response.on("data", (chunk) => (content += chunk));
        response.on("end", () => resolve({ status: response.statusCode, content }));
      }
    );
    req.on("timeout", () => req.destroy(new Error("HTTP verification timed out.")));
    req.on("error", reject);
  });
}

async function verifySite() {
  const verified = [];
  for (const page of pages) {
    const response = await request(`/${page}`);
    if (
      response.status !== 200 ||
      /color-palate|color-settings\.js|respond\.js|html5shiv|X-UA-Compatible|search-popup|action=["']blog\.html|<\/a>>\s*<\/a>|Fatal error|Parse error|Warning:/i.test(
        response.content
      )
    ) {
      throw new Error(`Page verification failed: ${page}`);
    }
    if (
      !/<html\b[^>]*lang=["']es["']/i.test(response.content) ||
      !/<meta\b[^>]*name=["']description["']/i.test(response.content) ||
      !/<link\b[^>]*rel=["']canonical["']/i.test(response.content) ||
      /user-scalable\s*=\s*0|maximum-scale\s*=\s*1(?:\.0)?/i.test(response.content)
    ) {
      throw new Error(`Metadata/accessibility verification failed: ${page}`);
    }
    verified.push(page);
  }
  for (const endpoint of ["/contacto/contact.php", "/ensayo/contacto/contact.php"]) {
    const response = await request(endpoint);
    if (
      response.status !== 200 ||
      !response.content.includes('name="csrf_token"') ||
      /color-switcher-design\.css|Fatal error|Parse error|Warning:/i.test(response.content)
    ) {
      throw new Error(`Form verification failed: ${endpoint}`);
    }
    verified.push(endpoint);
  }
  for (const confirmation of [
    { endpoint: "/contacto/redi.php", destination: "/contact.html" },
    { endpoint: "/contacto/redi.php?tipo=ensayo", destination: "/ensayos.html" },
  ]) {
    const response = await request(confirmation.endpoint);
    if (response.status !== 200 || !response.content.includes(confirmation.destination)) {
      throw new Error(`Confirmation verification failed: ${confirmation.endpoint}`);
    }
    verified.push(confirmation.endpoint);
  }
  const css = await request("/css/style.css");
  if (css.status !== 200 || /jquery-ui|jquery\.fancybox|jquery\.bootstrap-touchspin/i.test(css.content)) {
    throw new Error("CSS verification failed.");
  }
  const responsiveCss = await request("/css/responsive.css");
  if (
    responsiveCss.status !== 200 ||
    /banner-section-(?:two|three|four)|shop-page|coming-soon|search-popup/i.test(
      responsiveCss.content
    )
  ) {
    throw new Error("Responsive CSS verification failed.");
  }
  const javascript = await request("/js/script.js");
  if (
    javascript.status !== 200 ||
    !javascript.content.includes("Main Slider Carousel") ||
    /Custom Seclect Box|Fact Counter|Event Countdown Timer|Product Carousel Slider|Header Search/i.test(
      javascript.content
    )
  ) {
    throw new Error("JavaScript verification failed.");
  }
  return verified;
}

(async () => {
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  const backupRoot = path.join(root, "source-assets", "remote-backups", `frontend-${timestamp}`);
  const uploadedBackups = [];
  const removedBackups = [];
  const deleted = [];
  let client;
  try {
    client = await connect();
    const sftp = await new Promise((resolve, reject) =>
      client.sftp((error, value) => (error ? reject(error) : resolve(value)))
    );
    for (const relative of uploads) {
      const remote = remotePath(relative);
      const backup = path.join(backupRoot, relative);
      fs.mkdirSync(path.dirname(backup), { recursive: true });
      await invoke(sftp, "fastGet", remote, backup);
      uploadedBackups.push(relative);
      await invoke(sftp, "fastPut", path.join(root, relative), remote);
    }
    for (const relative of removals) {
      const remote = remotePath(relative);
      if (!(await exists(sftp, remote))) continue;
      const backup = path.join(backupRoot, relative);
      fs.mkdirSync(path.dirname(backup), { recursive: true });
      await invoke(sftp, "fastGet", remote, backup);
      removedBackups.push(relative);
      await invoke(sftp, "unlink", remote);
      deleted.push(relative);
    }

    const verified = await verifySite();
    for (const relative of deleted) {
      const response = await request(`/${relative.replaceAll("\\", "/")}`);
      if (response.status !== 404) throw new Error(`Removed asset still public: ${relative}`);
    }
    client.end();
    client = null;

    const report = {
      generatedAt: new Date().toISOString(),
      uploaded: uploads,
      deleted,
      verified,
      backupRoot: path.relative(root, backupRoot).replaceAll(path.sep, "/"),
      rolledBack: false,
    };
    fs.mkdirSync(path.join(root, "reports"), { recursive: true });
    fs.writeFileSync(
      path.join(root, "reports", "remote-frontend-cleanup.json"),
      `${JSON.stringify(report, null, 2)}\n`
    );
    console.log(`${uploads.length} files deployed; ${deleted.length} assets removed; ${verified.length} routes verified.`);
  } catch (error) {
    if (client) client.end();
    const rollbackClient = await connect();
    try {
      const rollbackSftp = await new Promise((resolve, reject) =>
        rollbackClient.sftp((sftpError, value) => (sftpError ? reject(sftpError) : resolve(value)))
      );
      for (const relative of uploadedBackups) {
        await invoke(rollbackSftp, "fastPut", path.join(backupRoot, relative), remotePath(relative));
      }
      for (const relative of removedBackups) {
        await invoke(rollbackSftp, "fastPut", path.join(backupRoot, relative), remotePath(relative));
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
