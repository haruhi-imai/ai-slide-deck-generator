#!/usr/bin/env node
/**
 * generate_images.js — prompts.md から gpt-image-2 PNGを生成するスクリプト
 *
 * 使い方:
 *   node scripts/generate_images.js [prompts.md] [output/png] [--dry-run]
 *
 * 依存:
 *   npm install openai dotenv
 *
 * 環境変数:
 *   OPENAI_API_KEY       必須
 */

require("dotenv").config();

const fs = require("fs/promises");
const path = require("path");
const OpenAI = require("openai");

const IMAGE_MODEL = "gpt-image-2";
const IMAGE_SIZE = "1536x1024";
const IMAGE_QUALITY = "high";

function extractFencedBlock(text) {
  const match = text.match(/```(?:[a-zA-Z0-9_-]+)?\n([\s\S]*?)```/);
  return (match ? match[1] : text).trim();
}

function normalizePrompt(text) {
  return extractFencedBlock(text)
    .split(/\r?\n/)
    .filter((line) => line.trim() !== "[共通スタイル]")
    .join("\n")
    .trim();
}

function parseTemplate(markdown) {
  const lines = markdown.split(/\r?\n/);
  let current = null;
  const sections = {};

  for (const rawLine of lines) {
    const line = rawLine.trim();
    const headingMatch = line.match(/^##\s+(.+)$/);

    if (headingMatch) {
      const heading = headingMatch[1].trim();

      if (heading.includes("全スライド共通スタイル")) {
        current = "__common__";
        sections[current] = [];
        continue;
      }

      const fileMatch = heading.match(/([A-Za-z0-9_-]+\.png)/i);
      if (fileMatch && /slide.*\.png/i.test(heading)) {
        current = fileMatch[1];
        sections[current] = [];
        continue;
      }

      current = null;
    }

    if (current) {
      sections[current].push(rawLine);
    }
  }

  const commonStyle = normalizePrompt((sections.__common__ || []).join("\n"));
  delete sections.__common__;

  const slides = Object.entries(sections)
    .map(([filename, bodyLines]) => ({
      filename,
      prompt: normalizePrompt(bodyLines.join("\n")),
    }))
    .filter((slide) => slide.prompt.length > 0)
    .sort((a, b) =>
      a.filename.localeCompare(b.filename, undefined, {
        numeric: true,
        sensitivity: "base",
      })
    );

  return { commonStyle, slides };
}

async function ensureDir(dirPath) {
  await fs.mkdir(dirPath, { recursive: true });
}

function createClient() {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY が未設定です。.env に設定してください。");
  }
  return new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });
}

async function generateImage(client, prompt, outputPath) {
  const result = await client.images.generate({
    model: IMAGE_MODEL,
    prompt,
    size: IMAGE_SIZE,
    quality: IMAGE_QUALITY,
    output_format: "png",
  });

  const b64 = result.data?.[0]?.b64_json;
  if (!b64) {
    throw new Error("画像データの取得に失敗しました。");
  }

  await fs.writeFile(outputPath, Buffer.from(b64, "base64"));
}

async function main() {
  const args = process.argv.slice(2);
  const dryRun = args.includes("--dry-run");
  const positional = args.filter((arg) => arg !== "--dry-run");
  const templatePath = positional[0] || "templates/image_prompts_template.md";
  const outputDir = positional[1] || "output/png";

  const markdown = await fs.readFile(templatePath, "utf8");
  const { commonStyle, slides } = parseTemplate(markdown);

  if (!slides.length) {
    throw new Error("テンプレート内に slide_XX.png 形式のセクションが見つかりません。");
  }

  console.log(`テンプレート: ${templatePath}`);
  console.log(`出力先: ${outputDir}`);
  console.log(`画像モデル: ${IMAGE_MODEL}`);
  console.log(`解像度/品質: ${IMAGE_SIZE} / ${IMAGE_QUALITY}`);
  console.log(`スライド数: ${slides.length}`);

  if (dryRun) {
    for (const [index, slide] of slides.entries()) {
      console.log(`[${index + 1}/${slides.length}] ${slide.filename}`);
    }
    console.log("\ndry-run のため画像生成は実行しません。");
    return;
  }

  await ensureDir(outputDir);

  const client = createClient();
  for (const [index, slide] of slides.entries()) {
    const finalPrompt = [commonStyle, slide.prompt].filter(Boolean).join("\n\n").trim();
    const outputPath = path.join(outputDir, slide.filename);

    console.log(`\n[${index + 1}/${slides.length}] 生成中: ${slide.filename}`);
    await generateImage(client, finalPrompt, outputPath);
    console.log(`完了: ${outputPath}`);
  }

  console.log("\nすべてのPNG生成が完了しました。");
}

main().catch((err) => {
  console.error("エラー:", err.message);
  process.exit(1);
});
