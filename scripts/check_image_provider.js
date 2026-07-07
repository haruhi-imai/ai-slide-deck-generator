#!/usr/bin/env node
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
    prefer: process.env.AI_SLIDE_IMAGE_PROVIDER || "auto",
    runtime: process.env.AI_SLIDE_RUNTIME || "auto",
  };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--prefer") args.prefer = argv[++i];
    else if (argv[i] === "--runtime") args.runtime = argv[++i];
  }
  return args;
}

function main() {
  const loadedEnvFiles = loadEnvFiles();
  const args = parseArgs(process.argv.slice(2));
  const hasOpenAIKey = Boolean(process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY.trim());
  const model = process.env.OPENAI_IMAGE_MODEL || "gpt-image-2";
  let provider = "blocked";
  let ready = false;
  let reason = "OPENAI_API_KEY is missing and no Codex image generation route can be verified from a Node script.";

  if (args.prefer === "codex-native-image2" || args.runtime === "codex") {
    provider = "codex-native-image2";
    ready = true;
    reason = "Codex runtime selected. Use native Codex image2/image generation from the agent/tool layer and save returned images as local PNG files.";
  } else if (args.prefer === "claude-code-codex-bridge" || args.runtime === "claude-code") {
    provider = "claude-code-codex-bridge";
    ready = true;
    reason = "Claude Code runtime selected. Call Codex through the available bridge/MCP/CLI; Codex must use native image2 and write local PNG files.";
  } else if (hasOpenAIKey) {
    provider = "openai-api";
    ready = true;
    reason = "OPENAI_API_KEY is available.";
  }

  console.log(JSON.stringify({
    provider,
    ready,
    runtime: args.runtime,
    model,
    env_files: loadedEnvFiles,
    openai_api_key: hasOpenAIKey ? "present" : "missing",
    reason,
  }, null, 2));
  process.exit(ready ? 0 : 1);
}

main();
