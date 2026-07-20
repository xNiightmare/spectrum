const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const sourceRoot = path.join(root, "site-src");
const pagesRoot = path.join(sourceRoot, "pages");
const manifest = JSON.parse(
  fs.readFileSync(path.join(sourceRoot, "manifest.json"), "utf8")
);
const siteData = JSON.parse(
  fs.readFileSync(path.join(sourceRoot, "data", "site.json"), "utf8")
);
const pageData = JSON.parse(
  fs.readFileSync(path.join(sourceRoot, "data", "pages.json"), "utf8")
);
const args = new Set(process.argv.slice(2));
const writeRoot = args.has("--write-root");
const checkOnly = args.has("--check");
const requireBaseline = args.has("--baseline");
const outputRoot = writeRoot ? root : path.join(root, ".build", "site");

function sha256(content) {
  return crypto.createHash("sha256").update(content).digest("hex");
}

function render(template, page, stack = []) {
  const withPartials = template.replace(
    /\{\{>\s*([^}]+?)\s*\}\}/g,
    (_, partialPath) => {
    const normalized = partialPath.trim().replaceAll("/", path.sep);
    const absolutePath = path.join(sourceRoot, normalized);
    if (!absolutePath.startsWith(sourceRoot + path.sep)) {
      throw new Error(`Unsafe partial path: ${partialPath}`);
    }
    if (stack.includes(absolutePath)) {
      throw new Error(`Circular partial: ${partialPath}`);
    }
    return render(fs.readFileSync(absolutePath, "utf8"), page, [
      ...stack,
      absolutePath,
    ]);
    }
  );

  return withPartials.replace(
    /\{\{\s*site\.([A-Za-z0-9_]+)\s*\}\}/g,
    (_, key) => {
      if (!(key in siteData)) {
        throw new Error(`Unknown site data field: ${key}`);
      }
      return String(siteData[key]);
    }
  ).replace(/\{\{\s*page\.([A-Za-z0-9_]+)\s*\}\}/g, (_, key) => {
    if (!(key in page)) throw new Error(`Unknown page data field: ${key}`);
    return String(page[key]);
  });
}

if (!checkOnly && !writeRoot && fs.existsSync(outputRoot)) {
  fs.rmSync(outputRoot, { recursive: true, force: true });
}

if (!checkOnly) {
  fs.mkdirSync(outputRoot, { recursive: true });
}

const failures = [];
const changedFromOriginal = [];
let built = 0;

for (const [file, metadata] of Object.entries(manifest.pages)) {
  const template = fs.readFileSync(path.join(pagesRoot, file), "utf8");
  if (!pageData[file]) throw new Error(`Missing page metadata: ${file}`);
  const output = render(template, pageData[file]);
  const actualHash = sha256(output);

  if (actualHash !== metadata.originalSha256) {
    changedFromOriginal.push({
      file,
      expected: metadata.originalSha256,
      actual: actualHash,
    });
  }

  if (output.includes("{{")) {
    failures.push(`${file}: unresolved template expression`);
  }

  if (!checkOnly) {
    fs.writeFileSync(path.join(outputRoot, file), output);
  }
  built++;
}

if (requireBaseline && changedFromOriginal.length) {
  for (const failure of changedFromOriginal) {
    console.error(
      `${failure.file}: expected ${failure.expected}, got ${failure.actual}`
    );
  }
  process.exitCode = 1;
} else if (failures.length) {
  for (const failure of failures) {
    console.error(failure);
  }
  process.exitCode = 1;
} else {
  const action = checkOnly
    ? "validated"
    : writeRoot
      ? "written to the public root"
      : "built in .build/site";
  console.log(
    `${built} pages ${action}; ${changedFromOriginal.length} intentionally ` +
      `differ from the downloaded baseline.`
  );
}
