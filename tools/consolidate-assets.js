const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const write = process.argv.includes("--write");
const mappings = [
  ...["css", "js", "fonts", "images"].flatMap((directory) => [
    { canonical: directory, duplicate: `contacto/${directory}` },
    { canonical: directory, duplicate: `ensayo/contacto/${directory}` },
  ]),
  {
    canonical: "contacto/easy_contact/img",
    duplicate: "ensayo/contacto/easy_contact/img",
  },
  {
    canonical: "contacto/easy_contact/style",
    duplicate: "ensayo/contacto/easy_contact/style",
  },
];
const unreferencedFiles = [
  "contacto/css/style.css",
  "contacto/images/resource/news-1.jpg",
  "contacto/images/resource/news-2.jpg",
  "contacto/images/resource/news-3.jpg",
  "contacto/easy_contact/img/Thumbs.db",
  "ensayo/contacto/css/style.css",
  "ensayo/contacto/images/resource/news-1.jpg",
  "ensayo/contacto/images/resource/news-2.jpg",
  "ensayo/contacto/images/resource/news-3.jpg",
  "images/resource/ENSAYOMEX1.jpg",
  "images/resource/ENSAYOMEX2.jpg",
  "images/resource/ENSAYOMEX3.jpg",
  "images/resource/newZz-1.jpg",
  "images/resource/newZz-2.jpg",
  "images/resource/newZz-3.jpg",
  "js/jquery.mixitup.js",
];

function hash(file) {
  return crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");
}

function listFiles(directory, relative = "") {
  if (!fs.existsSync(directory)) return [];
  const files = [];
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const childRelative = path.join(relative, entry.name);
    const childAbsolute = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...listFiles(childAbsolute, childRelative));
    } else if (entry.isFile()) {
      files.push(childRelative);
    }
  }
  return files;
}

function removeEmptyDirectories(directory) {
  if (!fs.existsSync(directory)) return;
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      removeEmptyDirectories(path.join(directory, entry.name));
    }
  }
  if (fs.readdirSync(directory).length === 0) {
    fs.rmdirSync(directory);
  }
}

let duplicateFiles = 0;
let duplicateBytes = 0;
let preservedDifferent = 0;

for (const mapping of mappings) {
  const canonicalRoot = path.join(root, ...mapping.canonical.split("/"));
  const duplicateRoot = path.join(root, ...mapping.duplicate.split("/"));

  for (const relative of listFiles(duplicateRoot)) {
    const canonical = path.join(canonicalRoot, relative);
    const duplicate = path.join(duplicateRoot, relative);
    if (fs.existsSync(canonical) && hash(canonical) === hash(duplicate)) {
      duplicateFiles++;
      duplicateBytes += fs.statSync(duplicate).size;
      if (write) fs.unlinkSync(duplicate);
    } else {
      preservedDifferent++;
    }
  }

  if (write) removeEmptyDirectories(duplicateRoot);
}

let unreferencedBytes = 0;
let unreferencedCount = 0;
for (const relative of unreferencedFiles) {
  const absolute = path.join(root, ...relative.split("/"));
  if (!fs.existsSync(absolute)) continue;
  unreferencedCount++;
  unreferencedBytes += fs.statSync(absolute).size;
  if (write) fs.unlinkSync(absolute);
}

console.log(
  `${write ? "Removed" : "Found"} ${duplicateFiles} exact duplicate files ` +
    `(${(duplicateBytes / 1024 / 1024).toFixed(2)} MB); ` +
    `${preservedDifferent} different files preserved; ` +
    `${unreferencedCount} unreferenced files ` +
    `(${(unreferencedBytes / 1024).toFixed(2)} KB) ` +
    `${write ? "removed" : "found"}.`
);
