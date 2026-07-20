const fs = require("fs");
const path = require("path");
const PhpParser = require("php-parser");

const root = path.resolve(__dirname, "..");
const excludedTopLevel = new Set([
  ".build",
  ".git",
  ".vscode",
  "node_modules",
  "reports",
  "site-src",
  "source-assets",
  "tools",
]);

function walk(directory, relative = "") {
  const files = [];
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (!relative && excludedTopLevel.has(entry.name)) continue;
    const childRelative = path.posix.join(relative, entry.name);
    const childAbsolute = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...walk(childAbsolute, childRelative));
    else if (entry.isFile() && entry.name.toLowerCase().endsWith(".php")) {
      files.push({ absolute: childAbsolute, relative: childRelative });
    }
  }
  return files;
}

const engine = new PhpParser.Engine({
  parser: { suppressErrors: false },
  ast: { withPositions: true },
});
const files = walk(root);
const failures = [];
for (const file of files) {
  try {
    engine.parseCode(fs.readFileSync(file.absolute, "utf8"), file.relative);
  } catch (error) {
    failures.push({ file: file.relative, message: error.message });
  }
}

const report = {
  generatedAt: new Date().toISOString(),
  files: files.length,
  failures,
};
fs.mkdirSync(path.join(root, "reports"), { recursive: true });
fs.writeFileSync(
  path.join(root, "reports", "php-lint.json"),
  `${JSON.stringify(report, null, 2)}\n`
);
console.log(`${files.length - failures.length}/${files.length} public PHP files parsed successfully.`);
if (failures.length) {
  failures.forEach((failure) => console.error(`${failure.file}: ${failure.message}`));
  process.exitCode = 1;
}
