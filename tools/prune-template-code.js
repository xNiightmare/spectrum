const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const write = process.argv.includes("--write");
const cssPath = path.join(root, "css", "style.css");
const jsPath = path.join(root, "js", "script.js");
const quarantineRoot = path.join(root, "source-assets", "quarantine", "template-code-originals");

const unusedCssHeadings = new Set([
  "Product Tabs Style",
  "Cart Section style",
  "Login / Register Section",
  "Cases Section",
  "Testimonial Section",
  "Technology Section",
  "Team Section",
  "Banner Section Two",
  "Counter Section",
  "About Section Two",
  "Team Section Two",
  "Appointment Section Two",
  "Banner Section Three",
  "Fluid Section One",
  "News Section Three",
  "Cases Section Two",
  "Pricing Section",
  "News Section Four",
  "Faq's Page Section",
  "Faq Form Section",
  "Faq Form",
  "Testimonial Page Section",
  "Coming Soon",
  "Services Page Section",
  "Styled Pagination",
  "Blog Page Section",
  "Comments Area",
  "Comment Form",
]);

function headingOf(section) {
  const match = section.match(/={10,}\s*\r?\n\s*([^\r\n]+?)\s*\r?\n={10,}/);
  return match ? match[1].trim() : "";
}

function pruneCss(content) {
  const sections = content.split(/(?=^\/\*\*\*\s*$)/m);
  const removed = [];
  const kept = sections.filter((section) => {
    const heading = headingOf(section);
    const duplicateUnusedCallToAction =
      heading === "Call To Action Section" && section.includes(".call-to-action-section-two");
    const trailingUnusedBanner =
      heading === "Banner Section Two" && section.includes(".banner-section-four");
    const shouldRemove =
      unusedCssHeadings.has(heading) || duplicateUnusedCallToAction || trailingUnusedBanner;
    if (shouldRemove) removed.push(heading);
    return !shouldRemove;
  });
  return { content: kept.join("").trimEnd() + "\n", removed };
}

function replaceBetween(content, start, end, replacement = "") {
  const startIndex = content.indexOf(start);
  const endIndex = content.indexOf(end, startIndex + start.length);
  if (startIndex < 0 || endIndex < 0) {
    throw new Error(`Could not find JavaScript range: ${start} -> ${end}`);
  }
  return content.slice(0, startIndex) + replacement + content.slice(endIndex);
}

function pruneJs(content) {
  if (!content.includes("\t//Custom Seclect Box")) return content;
  let output = content;
  output = replaceBetween(
    output,
    "\t//Custom Seclect Box",
    "\t//Gallery Filters",
    [
      "\t//Parallax Scene for Icons",
      "\tif ($('.parallax-scene-1').length) {",
      "\t\tnew Parallax($('.parallax-scene-1').get(0));",
      "\t}",
      "\t",
      "\t",
    ].join("\n")
  );
  output = replaceBetween(output, "\t//Fact Counter + Text Count", "\t//Main Slider Carousel");
  output = replaceBetween(output, "\t//Banner Carousel", "\t// Single Item Carousel");
  output = replaceBetween(output, "\t// Three Item Carousel", "\tif($('.clock-wrapper').length");
  output = replaceBetween(output, "\tif($('.clock-wrapper').length", "\t// Sponsors Item Carousel");
  output = replaceBetween(output, "\t//Event Countdown Timer", "\t//Tabs Box");
  output = replaceBetween(output, "\t//Accordion Box", "\t// Scroll to a Specific Div");
  return output.replace(/\n{4,}/g, "\n\n\n").trimEnd() + "\n";
}

function backup(relative, content) {
  const destination = path.join(quarantineRoot, relative);
  if (fs.existsSync(destination)) return;
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.writeFileSync(destination, content);
}

const cssBefore = fs.readFileSync(cssPath, "utf8");
const jsBefore = fs.readFileSync(jsPath, "utf8");
const cssResult = pruneCss(cssBefore);
const jsAfter = pruneJs(jsBefore);
const cssSaved = Buffer.byteLength(cssBefore) - Buffer.byteLength(cssResult.content);
const jsSaved = Buffer.byteLength(jsBefore) - Buffer.byteLength(jsAfter);

if (write) {
  backup(path.join("css", "style.css"), cssBefore);
  backup(path.join("js", "script.js"), jsBefore);
  fs.writeFileSync(cssPath, cssResult.content);
  fs.writeFileSync(jsPath, jsAfter);
  const report = {
    generatedAt: new Date().toISOString(),
    cssSectionsRemoved: cssResult.removed,
    cssBytesRemoved: cssSaved,
    javascriptBytesRemoved: jsSaved,
    backupRoot: path.relative(root, quarantineRoot).replaceAll(path.sep, "/"),
  };
  fs.mkdirSync(path.join(root, "reports"), { recursive: true });
  fs.writeFileSync(
    path.join(root, "reports", "template-code-pruning.json"),
    `${JSON.stringify(report, null, 2)}\n`
  );
}

console.log(
  `${write ? "Removed" : "Would remove"} ${cssResult.removed.length} CSS sections ` +
    `(${cssSaved} bytes) and ${jsSaved} bytes of unused JavaScript.`
);
