import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const SCRIPT_PATH = fileURLToPath(import.meta.url);
const SAMPLE_PATH = new URL("sample.md", import.meta.url);
const RESULT_PATH = new URL("result.md", import.meta.url);
const SIZES = [
  { label: "4 KB", bytes: 4 * 1024 },
  { label: "40 KB", bytes: 40 * 1024 },
  { label: "400 KB", bytes: 400 * 1024 },
  { label: "4 MB", bytes: 4 * 1024 * 1024 },
  { label: "40 MB", bytes: 40 * 1024 * 1024 },
];
const LIBS = ["nanomd", "markdown-it"];
const MIN_TOTAL_MS = 1000;
const MAX_RUNS = 50;
const TIMEOUT_MS = Number(process.env.BENCH_TIMEOUT_MS) || 10 * 60 * 1000;

function buildInput(bytes) {
  const sample = readFileSync(SAMPLE_PATH, "utf8");
  return sample.repeat(Math.ceil(bytes / Buffer.byteLength(sample))).slice(0, bytes);
}

async function loadRenderer(lib) {
  if (lib === "nanomd") {
    const { Parse } = await import("../dist/parser.esm.js");
    return (src) => Parse(src).html();
  }
  const { default: MarkdownIt } = await import("markdown-it");
  const md = new MarkdownIt();
  return (src) => md.render(src);
}

async function runChild(lib, bytes) {
  const render = await loadRenderer(lib);
  const input = buildInput(bytes);
  const rssBefore = process.memoryUsage().rss;
  if (bytes <= 4 * 1024 * 1024) {
    render(input);
  }
  const times = [];
  let outputBytes = 0;
  let total = 0;
  while (times.length < MAX_RUNS && (times.length === 0 || total < MIN_TOTAL_MS)) {
    const start = performance.now();
    const html = render(input);
    const elapsed = performance.now() - start;
    times.push(elapsed);
    total += elapsed;
    outputBytes = Buffer.byteLength(html);
  }
  times.sort((a, b) => a - b);
  const median = times[Math.floor(times.length / 2)];
  process.stdout.write(JSON.stringify({
    median,
    min: times[0],
    runs: times.length,
    outputBytes,
    rssMB: (process.memoryUsage().rss - rssBefore) / 1024 / 1024,
  }));
}

function measure(lib, size) {
  try {
    const out = execFileSync(process.execPath, ["--max-old-space-size=8192", SCRIPT_PATH, "--child", lib, String(size.bytes)], {
      encoding: "utf8",
      timeout: TIMEOUT_MS,
      maxBuffer: 1024 * 1024,
      stdio: ["ignore", "pipe", "pipe"],
    });
    return JSON.parse(out);
  } catch (err) {
    if (err.signal === "SIGTERM") {
      return { error: `[Timeout] ${lib}: exceeded ${TIMEOUT_MS} ms at ${size.label}` };
    }
    const reason = String(err.stderr || err.message).trim().split("\n").pop();
    return { error: `[Internal] ${lib}: ${reason} at ${size.label}` };
  }
}

function fmtMs(ms) {
  return ms >= 1000 ? `${(ms / 1000).toFixed(2)} s` : `${ms.toFixed(2)} ms`;
}

function cell(r, bytes) {
  if (r.error) {
    return { time: "failed", speed: "-", rss: "-" };
  }
  return {
    time: fmtMs(r.median),
    speed: `${(bytes / 1024 / 1024 / (r.median / 1000)).toFixed(1)} MB/s`,
    rss: `${r.rssMB.toFixed(0)} MB`,
  };
}

async function main() {
  const rows = [];
  const errors = [];
  for (const size of SIZES) {
    const result = {};
    for (const lib of LIBS) {
      process.stderr.write(`${size.label.padEnd(7)} ${lib.padEnd(12)} ... `);
      result[lib] = measure(lib, size);
      process.stderr.write(result[lib].error ? "failed\n" : `${fmtMs(result[lib].median)} (${result[lib].runs} runs)\n`);
      if (result[lib].error) {
        errors.push(result[lib].error);
      }
    }
    const nano = result.nanomd;
    const mdit = result["markdown-it"];
    const n = cell(nano, size.bytes);
    const m = cell(mdit, size.bytes);
    const ratio = nano.error || mdit.error ? "-" : `${(mdit.median / nano.median).toFixed(2)}x`;
    rows.push(`| ${size.label} | ${n.time} | ${m.time} | ${ratio} | ${n.speed} | ${m.speed} | ${n.rss} | ${m.rss} |`);
  }

  const { version: nanoVersion } = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
  const { version: mditVersion } = JSON.parse(readFileSync(new URL("../node_modules/markdown-it/package.json", import.meta.url), "utf8"));
  const lines = [
    `# nanomd vs markdown-it`,
    ``,
    `- nanomd ${nanoVersion} (\`Parse(src).html()\`, dist/parser.esm.js) / markdown-it ${mditVersion} (\`new MarkdownIt().render(src)\`)`,
    `- Node ${process.version}, ${process.platform}-${process.arch}; input = bench/sample.md repeated to size; median of up to ${MAX_RUNS} runs (>= ${MIN_TOTAL_MS} ms total)`,
    `- Speedup = markdown-it time / nanomd time (> 1x means nanomd is faster); RSS = resident memory growth during the run`,
    ``,
    `| Input | nanomd | markdown-it | Speedup | nanomd throughput | markdown-it throughput | nanomd RSS | markdown-it RSS |`,
    `|---|---|---|---|---|---|---|---|`,
    ...rows,
    ...(errors.length ? ["", ...errors.map((e) => `- ${e}`)] : []),
    ``,
  ];
  const report = lines.join("\n");
  writeFileSync(RESULT_PATH, report);
  process.stdout.write(`\n${report}`);
}

if (process.argv[2] === "--child") {
  await runChild(process.argv[3], Number(process.argv[4]));
} else {
  await main();
}
