#!/usr/bin/env node
/**
 * Generate PNG assets from image_prompts.md using OpenAI's image generation API.
 *
 * The exact GPT image model name can change. Set OPENAI_IMAGE_MODEL or pass
 * --model to use the model available to the project. The default is the
 * project standard image2 model name.
 */

const fs = require("fs");
const path = require("path");

function loadEnvFiles() {
  let dotenv;
  try {
    dotenv = require("dotenv");
  } catch {
    return [];
  }
  const loaded = [];
  [".env", ".env.local"].forEach((file) => {
    const fullPath = path.resolve(process.cwd(), file);
    if (!fs.existsSync(fullPath)) return;
    dotenv.config({ path: fullPath, quiet: true });
    loaded.push(file);
  });
  return loaded;
}

function parseArgs(argv) {
  const args = {
    model: process.env.OPENAI_IMAGE_MODEL || "gpt-image-2",
    size: "1536x1024",
    quality: "high",
    outputFormat: "png",
    start: 1,
    limit: null,
    dryRun: false,
    checkEnv: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const key = argv[i];
    if (key === "--prompts") args.prompts = argv[++i];
    else if (key === "--out") args.out = argv[++i];
    else if (key === "--model") args.model = argv[++i];
    else if (key === "--size") args.size = argv[++i];
    else if (key === "--quality") args.quality = argv[++i];
    else if (key === "--output-format") args.outputFormat = argv[++i];
    else if (key === "--start") args.start = Number(argv[++i]);
    else if (key === "--limit") args.limit = Number(argv[++i]);
    else if (key === "--dry-run") args.dryRun = true;
    else if (key === "--check-env") args.checkEnv = true;
  }
  if (!args.checkEnv && (!args.prompts || !args.out)) {
    console.error("Usage: node scripts/generate_images.js --prompts image_prompts.md --out images [--model MODEL] [--size 1536x1024] [--quality high] [--output-format png] [--start 1] [--limit 10] [--dry-run]");
    process.exit(1);
  }
  return args;
}

function parsePromptBlocks(markdown) {
  const heading = /^##\s+(.+?\.png)\s*$/gm;
  const matches = [...markdown.matchAll(heading)];
  return matches.map((match, index) => {
    const start = match.index + match[0].length;
    const end = index + 1 < matches.length ? matches[index + 1].index : markdown.length;
    const section = markdown.slice(start, end);
    const fence = section.match(/```(?:text)?\n([\s\S]*?)```/);
    return {
      file: path.basename(match[1].trim()),
      prompt: (fence ? fence[1] : section).trim(),
    };
  }).filter((item) => item.prompt.length > 0);
}

function selectBlocks(blocks, args) {
  const startIndex = Math.max(args.start - 1, 0);
  const endIndex = args.limit ? startIndex + args.limit : blocks.length;
  return blocks.slice(startIndex, endIndex);
}

async function callImageApi(prompt, args, apiKey) {
  const body = {
    model: args.model,
    prompt,
    size: args.size,
    quality: args.quality,
    output_format: args.outputFormat,
  };
  const res = await fetch("https://api.openai.com/v1/images/generations", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message = json.error?.message || JSON.stringify(json);
    throw new Error(`OpenAI image API failed (${res.status}): ${message}`);
  }
  const first = json.data && json.data[0];
  if (!first) throw new Error("OpenAI image API returned no image data");
  if (first.b64_json) return Buffer.from(first.b64_json, "base64");
  if (first.url) {
    const imageRes = await fetch(first.url);
    if (!imageRes.ok) throw new Error(`Failed to download generated image URL (${imageRes.status})`);
    return Buffer.from(await imageRes.arrayBuffer());
  }
  throw new Error("OpenAI image API response did not include b64_json or url");
}

async function main() {
  const loadedEnvFiles = loadEnvFiles();
  const args = parseArgs(process.argv.slice(2));
  if (args.checkEnv) {
    const hasKey = Boolean(process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY.trim());
    console.log(`OPENAI_API_KEY=${hasKey ? "present" : "missing"}`);
    console.log(`OPENAI_IMAGE_MODEL=${process.env.OPENAI_IMAGE_MODEL || args.model}`);
    console.log(`env_files=${loadedEnvFiles.length ? loadedEnvFiles.join(",") : "none"}`);
    if (!hasKey) process.exit(1);
    return;
  }
  const markdown = fs.readFileSync(args.prompts, "utf8");
  const blocks = selectBlocks(parsePromptBlocks(markdown), args);
  if (blocks.length === 0) throw new Error("No prompt blocks found. Use headings like '## slide_01_cover.png' followed by a fenced prompt.");

  fs.mkdirSync(args.out, { recursive: true });
  const manifest = [];
  if (args.dryRun) {
    blocks.forEach((block) => {
      manifest.push({ file: block.file, prompt_chars: block.prompt.length, dry_run: true });
      console.log(`[dry-run] ${block.file}: ${block.prompt.length} chars`);
    });
  } else {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error(
        "OPENAI_API_KEY is required unless --dry-run is used. Create .env.local with OPENAI_API_KEY=... or export it in your shell."
      );
    }
    for (const block of blocks) {
      const output = path.join(args.out, block.file);
      console.log(`Generating ${block.file} with ${args.model}`);
      const image = await callImageApi(block.prompt, args, apiKey);
      fs.writeFileSync(output, image);
      manifest.push({
        file: block.file,
        model: args.model,
        size: args.size,
        quality: args.quality,
        bytes: image.length,
      });
    }
  }
  fs.writeFileSync(path.join(args.out, "generation_manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`);
  console.log(`Wrote ${blocks.length} manifest entries to ${path.join(args.out, "generation_manifest.json")}`);
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
