const https = require("https");
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

// === Filled in by wiki-generate when this template is copied into a project ===
const REPO = "pardnchiu/NanoMD"; // owner/repo

const TAGS_DIR = path.join(__dirname, "public/docs/tags");

function githubToken() {
  if (process.env.GITHUB_TOKEN) return process.env.GITHUB_TOKEN;
  try {
    return execFileSync("gh", ["auth", "token"], { encoding: "utf-8", stdio: ["ignore", "pipe", "ignore"], timeout: 10000 }).trim();
  } catch {
    return "";
  }
}
const TOKEN = githubToken();

function fetch(url) {
  return new Promise((resolve, reject) => {
    const headers = { "User-Agent": "wiki-sync", Accept: "application/vnd.github+json" };
    // GITHUB_TOKEN lifts the 60 req/h anonymous rate limit and is required for private repos
    if (TOKEN) headers.Authorization = `Bearer ${TOKEN}`;
    https.get(url, { headers }, res => {
      res.setEncoding("utf8");
      let body = "";
      res.on("data", c => body += c);
      res.on("end", () => {
        if (res.statusCode >= 400) return reject(new Error(`HTTP ${res.statusCode}: ${body.slice(0, 200)}`));
        const link = res.headers.link || "";
        const next = (link.match(/<([^>]+)>;\s*rel="next"/) || [])[1] || null;
        resolve({ data: JSON.parse(body), next });
      });
      res.on("error", reject);
    }).on("error", reject);
  });
}

async function fetchAll() {
  const releases = [];
  let url = `https://api.github.com/repos/${REPO}/releases?per_page=100`;
  while (url) {
    const res = await fetch(url);
    releases.push(...res.data);
    url = res.next;
  }
  return releases;
}

async function main() {
  const releases = await fetchAll();
  if (!releases.length) {
    console.log("No releases found");
    process.exit(0);
  }

  fs.mkdirSync(TAGS_DIR, { recursive: true });

  const manifest = {};

  for (const r of releases) {
    const tag = r.tag_name;
    const date = (r.published_at || "").split("T")[0];
    const content = (r.body || "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
    fs.writeFileSync(path.join(TAGS_DIR, `${tag}.md`), content);
    manifest[tag] = date;
    console.log(`OK: ${tag}.md (${date})`);
  }

  fs.writeFileSync(path.join(TAGS_DIR, "manifest.json"), JSON.stringify(manifest, null, 2));
  console.log(`\nSynced ${releases.length} releases. Latest: ${releases[0].tag_name}`);
}

main().catch(err => { console.error(err); process.exit(1); });
