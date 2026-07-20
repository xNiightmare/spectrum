const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const excludedTopLevel = new Set([
  ".build",
  ".git",
  ".vscode",
  "reports",
  "site-src",
  "source-assets",
  "tools",
]);
const excludedDirectories = new Set(["node_modules", "vendor"]);
const textExtensions = new Set([
  ".conf",
  ".css",
  ".env",
  ".htaccess",
  ".html",
  ".ini",
  ".js",
  ".json",
  ".md",
  ".php",
  ".sql",
  ".txt",
  ".xml",
]);
const rules = [
  {
    id: "private-key",
    pattern: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,
  },
  {
    id: "aws-access-key",
    pattern: /\bAKIA[0-9A-Z]{16}\b/,
  },
  {
    id: "credential-in-url",
    pattern: /\b[a-z][a-z0-9+.-]*:\/\/[^\s/:]+:[^\s/@]+@/i,
  },
  {
    id: "hardcoded-password",
    pattern:
      /(?:\$|define\s*\(\s*["'])[^\n;)]*(?:password|passwd|pwd)[^\n=,)]*(?:=|,)\s*["'](?!\s*["'])[^"']+["']/i,
  },
  {
    id: "hardcoded-secret",
    pattern:
      /(?:\$|define\s*\(\s*["'])[^\n;)]*(?:api[_-]?secret|client[_-]?secret|secret[_-]?key)[^\n=,)]*(?:=|,)\s*["'](?!\s*["'])[^"']+["']/i,
  },
];

function walk(directory, relative = "") {
  const files = [];
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (!relative && excludedTopLevel.has(entry.name)) continue;
    if (entry.isDirectory() && excludedDirectories.has(entry.name)) continue;
    const childRelative = path.posix.join(relative, entry.name);
    const childAbsolute = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...walk(childAbsolute, childRelative));
    else if (entry.isFile()) files.push({ absolute: childAbsolute, relative: childRelative });
  }
  return files;
}

const findings = [];
for (const file of walk(root)) {
  const extension = path.extname(file.relative).toLowerCase();
  if (!textExtensions.has(extension) && path.basename(file.relative) !== ".htaccess") continue;
  const lines = fs.readFileSync(file.absolute, "utf8").split(/\r?\n/);
  lines.forEach((line, index) => {
    for (const rule of rules) {
      if (rule.pattern.test(line)) {
        findings.push({ file: file.relative, line: index + 1, rule: rule.id });
      }
    }
  });
}

const report = {
  generatedAt: new Date().toISOString(),
  scannedFiles: walk(root).length,
  findings,
};
const reportJson = path.join(root, "reports", "security-audit.json");
const reportMarkdown = path.join(root, "reports", "security-audit.md");
fs.mkdirSync(path.dirname(reportJson), { recursive: true });
fs.writeFileSync(reportJson, `${JSON.stringify(report, null, 2)}\n`);
fs.writeFileSync(
  reportMarkdown,
  `# Auditoría de secretos\n\n` +
    `Generada: ${report.generatedAt}\n\n` +
    `- Archivos revisados: ${report.scannedFiles}\n` +
    `- Hallazgos: ${findings.length}\n\n` +
    (findings.length
      ? findings.map((item) => `- \`${item.file}:${item.line}\` — ${item.rule}`).join("\n")
      : "No se detectaron secretos incrustados mediante las reglas actuales.") +
    "\n"
);
console.log(`${report.scannedFiles} files scanned; ${findings.length} potential secrets found.`);
process.exitCode = findings.length ? 1 : 0;
