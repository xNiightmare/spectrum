const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const outputRoot = path.join(root, ".build", "site");
const reportRoot = path.join(root, "reports");
const reportPath = path.join(reportRoot, "site-audit.json");

const pages = fs
  .readdirSync(outputRoot)
  .filter((file) => file.toLowerCase().endsWith(".html"))
  .sort();

function isExternal(reference) {
  return /^(?:[a-z]+:|\/\/|#)/i.test(reference);
}

function cleanReference(reference) {
  return reference
    .replace(/&amp;/g, "&")
    .split("#", 1)[0]
    .split("?", 1)[0]
    .trim();
}

function resolveReference(page, reference) {
  const clean = decodeURI(cleanReference(reference));
  if (!clean || isExternal(clean)) return null;

  const relative = clean.startsWith("/")
    ? clean.slice(1)
    : path.posix.join(path.posix.dirname(page), clean);
  const normalized = path.posix.normalize(relative);

  if (normalized.startsWith("../")) {
    return { normalized, exists: false, reason: "outside-public-root" };
  }

  const parts = normalized.split("/");
  const targetRoot = normalized.toLowerCase().endsWith(".html")
    ? outputRoot
    : root;
  const absolute = path.join(targetRoot, ...parts);

  return {
    normalized,
    exists: fs.existsSync(absolute),
    reason: fs.existsSync(absolute) ? null : "missing",
  };
}

const brokenReferences = [];
const functionalIssues = [];
const pageSummaries = [];
const titleOwners = new Map();

for (const page of pages) {
  const html = fs.readFileSync(path.join(outputRoot, page), "utf8");
  const references = [
    ...html.matchAll(/\b(?:href|src|action)\s*=\s*["']([^"']+)["']/gi),
  ].map((match) => match[1]);

  const activeHtml = html.replace(/<!--[\s\S]*?-->/g, "");
  const title = activeHtml.match(/<title>([\s\S]*?)<\/title>/i)?.[1].trim() || "";
  if (!title) functionalIssues.push({ page, type: "missing-title" });
  else {
    const owners = titleOwners.get(title) || [];
    owners.push(page);
    titleOwners.set(title, owners);
  }
  if (!/<html\b[^>]*\blang=["']es(?:-MX)?["']/i.test(activeHtml)) {
    functionalIssues.push({ page, type: "missing-spanish-language" });
  }
  if (!/<meta\b[^>]*name=["']description["'][^>]*content=["'][^"']{40,}["']/i.test(activeHtml)) {
    functionalIssues.push({ page, type: "missing-meta-description" });
  }
  if (!/<link\b[^>]*rel=["']canonical["'][^>]*href=["']https:\/\/acusticaspectrum\.com\//i.test(activeHtml)) {
    functionalIssues.push({ page, type: "missing-canonical-url" });
  }
  if (/user-scalable\s*=\s*(?:0|no)|maximum-scale\s*=\s*1(?:\.0)?/i.test(activeHtml)) {
    functionalIssues.push({ page, type: "zoom-disabled" });
  }
  for (const match of activeHtml.matchAll(/<img\b([^>]*)>/gi)) {
    if (!/\balt\s*=/i.test(match[1])) {
      functionalIssues.push({ page, type: "image-missing-alt" });
    }
  }
  for (const match of activeHtml.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)) {
    const attributes = match[1];
    const label = match[2].replace(/<[^>]+>/g, "").trim();
    const href = attributes.match(/\bhref\s*=\s*["']([^"']*)["']/i)?.[1];
    const allowedControl =
      /\bclass\s*=\s*["'][^"']*close-side-widget/i.test(attributes) ||
      /^(Servicios|Productos)$/i.test(label);
    if ((href === "" || href === "#") && !allowedControl) {
      functionalIssues.push({ page, type: "placeholder-link", label });
    }
    if (
      /\btarget\s*=\s*["']_blank["']/i.test(attributes) &&
      !/\brel\s*=\s*["'][^"']*noopener/i.test(attributes)
    ) {
      functionalIssues.push({ page, type: "unsafe-external-link", label });
    }
  }
  if (/\baction\s*=\s*["']blog\.html["']/i.test(activeHtml)) {
    functionalIssues.push({ page, type: "broken-search-form" });
  }
  if (/<div\b[^>]*class=["'][^"']*search-popup/i.test(activeHtml)) {
    functionalIssues.push({ page, type: "orphan-search-popup" });
  }
  if (/<\/a>>\s*<\/a>/i.test(activeHtml)) {
    functionalIssues.push({ page, type: "malformed-anchor" });
  }

  const localReferences = [];
  for (const reference of references) {
    const resolved = resolveReference(page, reference);
    if (!resolved) continue;
    localReferences.push(resolved.normalized);
    if (!resolved.exists) {
      brokenReferences.push({
        page,
        reference,
        resolved: resolved.normalized,
        reason: resolved.reason,
      });
    }
  }

  pageSummaries.push({
    page,
    bytes: Buffer.byteLength(html),
    localReferenceCount: localReferences.length,
    uniqueLocalReferenceCount: new Set(localReferences).size,
  });
}

for (const [title, owners] of titleOwners) {
  if (owners.length > 1) {
    functionalIssues.push({ type: "duplicate-title", title, pages: owners });
  }
}

const report = {
  generatedAt: new Date().toISOString(),
  pageCount: pages.length,
  brokenReferenceCount: brokenReferences.length,
  brokenReferences,
  functionalIssueCount: functionalIssues.length,
  functionalIssues,
  pages: pageSummaries,
};

fs.mkdirSync(reportRoot, { recursive: true });
fs.writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`);

console.log(
  `${pages.length} pages audited; ${brokenReferences.length} broken local ` +
    `references; ${functionalIssues.length} functional issues. ` +
    `Report: ${path.relative(root, reportPath)}`
);

if (brokenReferences.length || functionalIssues.length) process.exitCode = 1;
