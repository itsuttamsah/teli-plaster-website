const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..", "public");
const errors = [];

function walk(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const full = path.join(directory, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}

const htmlFiles = walk(root).filter(file => file.endsWith(".html"));
const assetRefs = new Set();
for (const file of htmlFiles) {
  const source = fs.readFileSync(file, "utf8");
  if (/YOUR-DOMAIN\.com|Placeholder\. Replace/i.test(source)) {
    errors.push(`${path.relative(root, file)} contains placeholder deployment or photo text`);
  }
  for (const match of source.matchAll(/(?:data-src|src|href)="(\/assets\/[^"]+)"/g)) {
    assetRefs.add(match[1]);
  }
}

const configPath = path.join(root, "assets", "js", "config.js");
const configSource = fs.readFileSync(configPath, "utf8");
const configStart = configSource.indexOf("window.SITE=");
if (configStart < 0) {
  errors.push("assets/js/config.js does not define window.SITE");
} else {
  try {
    const configJson = configSource.slice(configStart + "window.SITE=".length).trim().replace(/;\s*$/, "");
    const site = JSON.parse(configJson);
    for (const item of [...site.projects, ...site.gallery]) assetRefs.add(item.src);
  } catch (error) {
    errors.push(`assets/js/config.js contains invalid site configuration: ${error.message}`);
  }
}

for (const ref of assetRefs) {
  const assetPath = path.resolve(root, ref.slice(1));
  if (!assetPath.startsWith(root + path.sep) || !fs.existsSync(assetPath)) {
    errors.push(`Missing referenced asset: ${ref}`);
  }
}

if (!fs.existsSync(path.join(root, "404.html"))) errors.push("public/404.html is missing");
if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(`Checked ${htmlFiles.length} HTML pages and ${assetRefs.size} referenced assets.`);
