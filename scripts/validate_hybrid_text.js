#!/usr/bin/env node
/**
 * validate_hybrid_text.js — ハイブリッドPPTX用JSONの文字一致検証
 *
 * sourceText に列挙した文字列が textBoxes に正確に含まれることを確認する。
 * backgroundPrompt に日本語が含まれる場合は、重要文字を画像へ焼き込むリスクとして警告する。
 */

const fs = require("fs");

function parseArgs(argv) {
  const args = { spec: "templates/hybrid_deck_template.json" };
  for (let i = 0; i < argv.length; i++) {
    const key = argv[i];
    if (key === "--spec") args.spec = argv[++i];
    else if (key === "--help" || key === "-h") args.help = true;
  }
  if (args.help) {
    console.log("Usage: node scripts/validate_hybrid_text.js --spec <deck.json>");
    process.exit(0);
  }
  return args;
}

function flattenTextBoxes(slide) {
  return (slide.textBoxes || []).map((box) => String(box.text || ""));
}

function containsJapanese(text) {
  return /[\u3040-\u30ff\u3400-\u9fff]/.test(text);
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const deck = JSON.parse(fs.readFileSync(args.spec, "utf8"));
  const errors = [];
  const warnings = [];

  if (!Array.isArray(deck.slides) || deck.slides.length === 0) {
    errors.push("slides が空です");
  }

  for (const [index, slide] of (deck.slides || []).entries()) {
    const label = slide.id || `slide_${String(index + 1).padStart(2, "0")}`;
    const textBoxes = flattenTextBoxes(slide);
    const joined = textBoxes.join("\n");

    if (textBoxes.length === 0) {
      warnings.push(`${label}: textBoxes がありません`);
    }

    for (const expected of slide.sourceText || []) {
      if (!joined.includes(expected)) {
        errors.push(`${label}: sourceText が textBoxes に見つかりません: ${expected}`);
      }
    }

    if (slide.backgroundPrompt && containsJapanese(slide.backgroundPrompt)) {
      warnings.push(`${label}: backgroundPrompt に日本語が含まれます。重要文字を背景画像に焼き込まないでください`);
    }
  }

  console.log(`検証対象: ${args.spec}`);
  console.log(`スライド数: ${(deck.slides || []).length}`);

  if (warnings.length > 0) {
    console.log("\n警告:");
    for (const warning of warnings) console.log(`- ${warning}`);
  }

  if (errors.length > 0) {
    console.error("\n文字検証NG:");
    for (const error of errors) console.error(`- ${error}`);
    process.exit(1);
  }

  console.log("\n文字検証OK");
}

main();
