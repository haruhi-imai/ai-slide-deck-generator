#!/usr/bin/env node
/**
 * qa_report.js — generated slide deck QA report builder.
 *
 * Produces a Markdown report that separates:
 * - automated checks we can verify from local files
 * - visual/reviewer checks that must be confirmed before external use
 *
 * No npm dependencies are required.
 */

const fs = require("fs");
const path = require("path");

function parseArgs(argv) {
  const args = {
    pattern: "*.png",
    title: "",
    audience: "社外向け",
    provider: "",
    notes: "",
    expectedCount: null,
    visualReviewed: false,
  };

  for (let i = 0; i < argv.length; i++) {
    const key = argv[i];
    if (key === "--dir") args.dir = argv[++i];
    else if (key === "--pptx") args.pptx = argv[++i];
    else if (key === "--out") args.out = argv[++i];
    else if (key === "--pattern") args.pattern = argv[++i];
    else if (key === "--title") args.title = argv[++i];
    else if (key === "--audience") args.audience = argv[++i];
    else if (key === "--provider") args.provider = argv[++i];
    else if (key === "--notes") args.notes = argv[++i];
    else if (key === "--expected-count") args.expectedCount = Number(argv[++i]);
    else if (key === "--visual-reviewed") args.visualReviewed = true;
  }

  if (!args.dir || !args.out) {
    console.error(
      "Usage: node scripts/qa_report.js --dir <png_folder> --out <report.md> [--pptx output.pptx] [--pattern glob] [--title T] [--audience A] [--provider P] [--expected-count N] [--visual-reviewed]"
    );
    process.exit(1);
  }

  return args;
}

function globSimple(dir, pattern) {
  const regex = new RegExp(
    "^" + pattern.split("*").map((s) => s.replace(/[.+?^${}()|[\]\\]/g, "\\$&")).join(".*") + "$"
  );
  return fs
    .readdirSync(dir)
    .filter((f) => regex.test(f))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" }))
    .map((f) => path.join(dir, f));
}

function getPngSize(filePath) {
  const buf = Buffer.alloc(24);
  const fd = fs.openSync(filePath, "r");
  fs.readSync(fd, buf, 0, 24, 0);
  fs.closeSync(fd);
  const isPng = buf.slice(0, 8).toString("hex") === "89504e470d0a1a0a";
  if (!isPng) throw new Error(`${filePath} is not a PNG file`);
  return {
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
  };
}

function formatBytes(bytes) {
  if (bytes >= 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  if (bytes >= 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${bytes} B`;
}

function statusIcon(status) {
  if (status === "pass") return "PASS";
  if (status === "warn") return "WARN";
  return "FAIL";
}

function addCheck(checks, status, label, detail, recommendation = "") {
  checks.push({ status, label, detail, recommendation });
}

function detectNumberGaps(files) {
  const numbered = files
    .map((file) => {
      const base = path.basename(file);
      const match = base.match(/(?:slide[_-]?)?(\d{1,3})/i);
      return match ? Number(match[1]) : null;
    })
    .filter((n) => Number.isInteger(n))
    .sort((a, b) => a - b);

  if (numbered.length < 2) return [];

  const gaps = [];
  for (let n = numbered[0]; n <= numbered[numbered.length - 1]; n++) {
    if (!numbered.includes(n)) gaps.push(n);
  }
  return gaps;
}

function buildReport(args) {
  const checks = [];
  const visualChecks = [
    ["文字可読性", "タイトル・本文・注釈が投影/共有画面で読める。小さすぎる文字、文字化け、tofu(□)がない。"],
    ["内容一致", "依頼テーマ・対象者・用途と各スライドの内容が一致している。余計な話題が混ざっていない。"],
    ["論理構成", "表紙から結論までの流れが自然。重複、抜け漏れ、順番の違和感がない。"],
    ["図解品質", "図、矢印、カード、表の関係性が理解できる。装飾が情報を邪魔していない。"],
    ["社外公開リスク", "機密情報、未確認の数値、誇大表現、断定しすぎる表現、権利上危ない素材がない。"],
    ["ブランド/ロゴ", "ロゴ・社名・ブランドカラーを使う場合、利用許可と表記が適切。サンプル用途ならその旨が分かる。"],
    ["画像生成の破綻", "人物、手、アイコン、ロゴ、文字、表が不自然に崩れていない。"],
    ["本格イラスト", "各スライドに十分な面積を占めるimage2/gpt-image-2の本格イラストがあり、小さいアイコンやPPTX図形だけで済ませていない。"],
    ["一貫性", "配色、余白、見出し位置、トーン、キャラクター/モチーフがスライド間で揃っている。"],
    ["品質ゲート", "quality_gate.mdで表紙は5項目すべて9/10以上、2枚目以降は8/10以上。未達項目は修正済み。"],
  ];

  const generatedAt = new Date().toISOString();
  const files = globSimple(args.dir, args.pattern);

  addCheck(
    checks,
    files.length > 0 ? "pass" : "fail",
    "PNGファイル",
    files.length > 0 ? `${files.length} files matched (${args.pattern})` : `No files matched ${args.pattern}`,
    files.length > 0 ? "" : "画像生成または--dir/--patternを確認してください。"
  );

  if (args.expectedCount !== null) {
    addCheck(
      checks,
      files.length === args.expectedCount ? "pass" : "fail",
      "指定枚数",
      `Expected ${args.expectedCount}, found ${files.length}`,
      files.length === args.expectedCount ? "" : "指定枚数と出力枚数が違います。生成漏れ・余分な画像を確認してください。"
    );
  }

  if (args.provider) {
    const providerLower = args.provider.toLowerCase();
    const isPlaceholder = providerLower.includes("placeholder");
    addCheck(
      checks,
      isPlaceholder ? "warn" : "pass",
      "画像生成モード",
      args.provider,
      isPlaceholder ? "placeholder画像は社外提出不可です。実画像で再生成してください。" : ""
    );
  }

  const imageRows = [];
  const ratios = [];
  const sizes = [];
  const basenames = new Set();
  const duplicateNames = [];

  for (const file of files) {
    const stat = fs.statSync(file);
    const size = getPngSize(file);
    const ratio = size.width / size.height;
    ratios.push(ratio);
    sizes.push(stat.size);

    const base = path.basename(file);
    if (basenames.has(base)) duplicateNames.push(base);
    basenames.add(base);

    imageRows.push({
      filename: base,
      width: size.width,
      height: size.height,
      ratio,
      bytes: stat.size,
    });
  }

  if (files.length > 0) {
    const first = imageRows[0];
    const ratioMismatches = imageRows.filter((row) => Math.abs(row.ratio - first.ratio) > 0.02);
    const minBytes = Math.min(...sizes);
    const maxBytes = Math.max(...sizes);
    const tinyFiles = imageRows.filter((row) => row.bytes < 20 * 1024);
    const gaps = detectNumberGaps(files);

    addCheck(
      checks,
      ratioMismatches.length === 0 ? "pass" : "warn",
      "画像比率の統一",
      ratioMismatches.length === 0
        ? `All images are close to ${first.width}x${first.height} (${first.ratio.toFixed(3)})`
        : `${ratioMismatches.length} image(s) have a different aspect ratio`,
      ratioMismatches.length === 0 ? "" : "比率差がある画像はPPTXで歪みや余白差が出る可能性があります。"
    );

    addCheck(
      checks,
      duplicateNames.length === 0 ? "pass" : "fail",
      "ファイル名重複",
      duplicateNames.length === 0 ? "No duplicate filenames" : duplicateNames.join(", "),
      duplicateNames.length === 0 ? "" : "重複ファイル名を修正してください。"
    );

    addCheck(
      checks,
      gaps.length === 0 ? "pass" : "warn",
      "連番チェック",
      gaps.length === 0 ? "No obvious numeric gaps" : `Missing number(s): ${gaps.join(", ")}`,
      gaps.length === 0 ? "" : "意図した欠番でない場合は、生成漏れを確認してください。"
    );

    addCheck(
      checks,
      tinyFiles.length === 0 ? "pass" : "warn",
      "画像ファイルサイズ",
      tinyFiles.length === 0
        ? `Range: ${formatBytes(minBytes)} - ${formatBytes(maxBytes)}`
        : `${tinyFiles.length} very small file(s) detected`,
      tinyFiles.length === 0 ? "" : "極端に小さいPNGは生成失敗やplaceholderの可能性があります。"
    );
  }

  if (args.pptx) {
    if (fs.existsSync(args.pptx)) {
      const stat = fs.statSync(args.pptx);
      const header = Buffer.alloc(4);
      const fd = fs.openSync(args.pptx, "r");
      fs.readSync(fd, header, 0, 4, 0);
      fs.closeSync(fd);
      const looksLikeZip = header[0] === 0x50 && header[1] === 0x4b;

      addCheck(
        checks,
        looksLikeZip && stat.size > 0 ? "pass" : "fail",
        "PPTXファイル",
        `${path.basename(args.pptx)} (${formatBytes(stat.size)}), header=${header.toString("hex")}`,
        looksLikeZip ? "" : "PPTXはZIP形式です。壊れている可能性があります。PowerPoint/Keynoteで開いて確認してください。"
      );
    } else {
      addCheck(checks, "fail", "PPTXファイル", `Not found: ${args.pptx}`, "PPTX出力パスを確認してください。");
    }
  } else {
    addCheck(checks, "warn", "PPTXファイル", "Not provided", "--pptx を指定するとPPTX存在確認もできます。");
  }

  const failCount = checks.filter((check) => check.status === "fail").length;
  const warnCount = checks.filter((check) => check.status === "warn").length;
  const automatedVerdict = failCount > 0 ? "再生成/修正必須" : warnCount > 0 ? "要確認" : "機械チェック通過";
  const releaseVerdict =
    failCount > 0
      ? "提出不可"
      : args.visualReviewed && warnCount === 0
        ? "提出候補"
        : "目視QA待ち";

  const lines = [];
  lines.push(`# QA Report: ${args.title || "Untitled deck"}`);
  lines.push("");
  lines.push(`- Generated at: ${generatedAt}`);
  lines.push(`- Target audience: ${args.audience}`);
  lines.push(`- Image folder: \`${args.dir}\``);
  lines.push(`- Pattern: \`${args.pattern}\``);
  if (args.pptx) lines.push(`- PPTX: \`${args.pptx}\``);
  if (args.provider) lines.push(`- Image provider: ${args.provider}`);
  if (args.notes) lines.push(`- Notes: ${args.notes}`);
  lines.push("");
  lines.push(`## Overall Verdict`);
  lines.push("");
  lines.push(`**${releaseVerdict}**`);
  lines.push("");
  lines.push(`- Automated verdict: ${automatedVerdict}`);
  lines.push(`- Visual QA reviewed: ${args.visualReviewed ? "yes" : "no"}`);
  lines.push(`- Fail: ${failCount}`);
  lines.push(`- Warn: ${warnCount}`);
  lines.push(`- Pass: ${checks.filter((check) => check.status === "pass").length}`);
  lines.push("");
  lines.push(`## Automated Checks`);
  lines.push("");
  lines.push("| Status | Check | Detail | Recommendation |");
  lines.push("|---|---|---|---|");
  for (const check of checks) {
    lines.push(
      `| ${statusIcon(check.status)} | ${check.label} | ${check.detail.replace(/\|/g, "\\|")} | ${check.recommendation.replace(/\|/g, "\\|")} |`
    );
  }
  lines.push("");
  lines.push("## Image Inventory");
  lines.push("");
  if (imageRows.length === 0) {
    lines.push("No images found.");
  } else {
    lines.push("| # | File | Size | Ratio | File size |");
    lines.push("|---:|---|---:|---:|---:|");
    imageRows.forEach((row, index) => {
      lines.push(
        `| ${index + 1} | ${row.filename} | ${row.width}x${row.height} | ${row.ratio.toFixed(3)} | ${formatBytes(row.bytes)} |`
      );
    });
  }
  lines.push("");
  lines.push("## Visual QA Checklist");
  lines.push("");
  lines.push("以下は自動判定ではなく、人間または別エージェントで確認してください。社外提出前は全項目を確認済みにします。");
  lines.push("");
  for (const [label, detail] of visualChecks) {
    lines.push(`- [${args.visualReviewed ? "x" : " "}] **${label}**: ${detail}`);
  }
  lines.push("");
  lines.push("## Slide-by-Slide Review Notes");
  lines.push("");
  if (imageRows.length === 0) {
    lines.push("- No slide images to review.");
  } else {
    for (const row of imageRows) {
      lines.push(`- [ ] ${row.filename}: `);
    }
  }
  lines.push("");
  lines.push("## Decision Log");
  lines.push("");
  lines.push("- Reviewer:");
  lines.push("- Reviewed at:");
  lines.push("- Decision: 提出可 / 要修正 / 再生成");
  lines.push("- Required fixes:");
  lines.push("");

  return lines.join("\n");
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const report = buildReport(args);
  fs.mkdirSync(path.dirname(args.out), { recursive: true });
  fs.writeFileSync(args.out, report, "utf8");
  console.log(`QA report written: ${args.out}`);
}

main();
