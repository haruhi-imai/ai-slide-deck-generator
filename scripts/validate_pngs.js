#!/usr/bin/env node
/**
 * validate_pngs.js — 生成済みPNGの機械検収
 *
 * 使い方:
 *   node scripts/validate_pngs.js output/png --expected 6
 *   node scripts/validate_pngs.js --dir output/png --pattern "slide_*.png" --width 1536 --height 1024
 */

const fs = require("fs");
const path = require("path");

function parseArgs(argv) {
  const args = {
    dir: null,
    pattern: "slide_*.png",
    expected: null,
    width: null,
    height: null,
    ratioTolerance: 0.02,
    minSizeKb: 25,
  };

  const positionals = [];
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--dir") args.dir = argv[++i];
    else if (arg === "--pattern") args.pattern = argv[++i];
    else if (arg === "--expected") args.expected = Number(argv[++i]);
    else if (arg === "--width") args.width = Number(argv[++i]);
    else if (arg === "--height") args.height = Number(argv[++i]);
    else if (arg === "--ratio-tolerance") args.ratioTolerance = Number(argv[++i]);
    else if (arg === "--min-size-kb") args.minSizeKb = Number(argv[++i]);
    else if (arg === "--help" || arg === "-h") args.help = true;
    else positionals.push(arg);
  }

  if (!args.dir && positionals[0]) args.dir = positionals[0];
  if (args.help || !args.dir) {
    console.log(
      "Usage: node scripts/validate_pngs.js <png_dir> [--expected N] [--pattern slide_*.png] [--width W] [--height H] [--min-size-kb N]"
    );
    process.exit(args.help ? 0 : 1);
  }
  return args;
}

function globSimple(dir, pattern) {
  const regex = new RegExp(
    "^" + pattern.split("*").map((s) => s.replace(/[.+?^${}()|[\]\\]/g, "\\$&")).join(".*") + "$"
  );
  return fs
    .readdirSync(dir)
    .filter((name) => regex.test(name))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" }))
    .map((name) => path.join(dir, name));
}

function getPngSize(filePath) {
  const buf = Buffer.alloc(24);
  const fd = fs.openSync(filePath, "r");
  fs.readSync(fd, buf, 0, 24, 0);
  fs.closeSync(fd);
  const signature = buf.slice(0, 8).toString("hex");
  if (signature !== "89504e470d0a1a0a") {
    throw new Error("PNG署名が不正です");
  }
  return {
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
  };
}

function getSlideNumber(filePath) {
  const match = path.basename(filePath).match(/^slide_(\d+)/i);
  return match ? Number(match[1]) : null;
}

function formatKb(bytes) {
  return `${Math.round(bytes / 1024)}KB`;
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const errors = [];
  const warnings = [];

  if (!fs.existsSync(args.dir) || !fs.statSync(args.dir).isDirectory()) {
    console.error(`エラー: ディレクトリが見つかりません: ${args.dir}`);
    process.exit(1);
  }

  const files = globSimple(args.dir, args.pattern);
  if (files.length === 0) {
    console.error(`エラー: 一致するPNGが見つかりません: ${args.dir}/${args.pattern}`);
    process.exit(1);
  }

  if (args.expected !== null && files.length !== args.expected) {
    errors.push(`枚数不一致: 期待 ${args.expected} 枚 / 実際 ${files.length} 枚`);
  }

  const firstSlideNumber = getSlideNumber(files[0]);
  const slideNumbers = files.map(getSlideNumber);
  if (slideNumbers.some((n) => n === null)) {
    warnings.push("一部ファイル名が slide_NN_*.png 形式ではありません");
  } else if (firstSlideNumber !== 1) {
    errors.push(`先頭番号が slide_01 ではありません: slide_${String(firstSlideNumber).padStart(2, "0")}`);
  } else {
    const seen = new Set(slideNumbers);
    const max = Math.max(...slideNumbers);
    const missing = [];
    for (let n = 1; n <= max; n++) {
      if (!seen.has(n)) missing.push(`slide_${String(n).padStart(2, "0")}`);
    }
    if (missing.length > 0) {
      errors.push(`欠番があります: ${missing.join(", ")}`);
    }
  }

  const rows = [];
  let baseRatio = null;
  for (const file of files) {
    const name = path.basename(file);
    const stat = fs.statSync(file);
    let size;
    try {
      size = getPngSize(file);
    } catch (err) {
      errors.push(`${name}: ${err.message}`);
      continue;
    }

    const ratio = size.width / size.height;
    if (baseRatio === null) baseRatio = ratio;

    if (args.width !== null && size.width !== args.width) {
      errors.push(`${name}: 幅が不一致です (${size.width} != ${args.width})`);
    }
    if (args.height !== null && size.height !== args.height) {
      errors.push(`${name}: 高さが不一致です (${size.height} != ${args.height})`);
    }
    if (Math.abs(ratio - baseRatio) > args.ratioTolerance) {
      errors.push(`${name}: 比率が1枚目と異なります (${ratio.toFixed(3)} != ${baseRatio.toFixed(3)})`);
    }
    if (stat.size < args.minSizeKb * 1024) {
      warnings.push(`${name}: ファイルサイズが小さすぎる可能性があります (${formatKb(stat.size)})`);
    }

    rows.push({ name, width: size.width, height: size.height, ratio, bytes: stat.size });
  }

  console.log(`検収対象: ${args.dir}/${args.pattern}`);
  console.log(`検出枚数: ${files.length}`);
  for (const row of rows) {
    console.log(
      `- ${row.name}: ${row.width}x${row.height}, ratio=${row.ratio.toFixed(3)}, size=${formatKb(row.bytes)}`
    );
  }

  if (warnings.length > 0) {
    console.log("\n警告:");
    for (const warning of warnings) console.log(`- ${warning}`);
  }

  if (errors.length > 0) {
    console.error("\n検収NG:");
    for (const error of errors) console.error(`- ${error}`);
    process.exit(1);
  }

  console.log("\n検収OK");
}

main();
