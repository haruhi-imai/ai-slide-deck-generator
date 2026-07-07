#!/usr/bin/env node
/**
 * Mark slide 1 design DNA as reviewed after a cover image review.
 *
 * A deterministic script cannot visually understand the image. This script
 * intentionally requires human/agent review notes and records the cover image
 * path so the plan is no longer relying on synthetic pre-generation DNA.
 */

const fs = require("fs");
const path = require("path");

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    const key = argv[i];
    if (key === "--plan") args.plan = argv[++i];
    else if (key === "--cover") args.cover = argv[++i];
    else if (key === "--notes") args.notes = argv[++i];
    else if (key === "--out") args.out = argv[++i];
  }
  if (!args.plan || !args.cover || !args.notes) {
    console.error("Usage: node scripts/extract_design_dna.js --plan slide_plan.json --cover images/slide_01_cover.png --notes cover_review.md [--out slide_plan.json]");
    process.exit(1);
  }
  args.out = args.out || args.plan;
  return args;
}

function getPngSize(filePath) {
  const buf = Buffer.alloc(24);
  const fd = fs.openSync(filePath, "r");
  fs.readSync(fd, buf, 0, 24, 0);
  fs.closeSync(fd);
  const isPng = buf.slice(0, 8).toString("hex") === "89504e470d0a1a0a";
  if (!isPng) throw new Error(`${filePath} is not a PNG file`);
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

function nonEmptyLines(text) {
  return text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
}

function inferList(notes, label, fallback) {
  const found = nonEmptyLines(notes)
    .filter((line) => line.toLowerCase().startsWith(`${label.toLowerCase()}:`))
    .flatMap((line) => line.slice(label.length + 1).split(",").map((part) => part.trim()).filter(Boolean));
  return found.length ? found : fallback;
}

function inferText(notes, label, fallback) {
  const line = nonEmptyLines(notes).find((item) => item.toLowerCase().startsWith(`${label.toLowerCase()}:`));
  return line ? line.slice(label.length + 1).trim() : fallback;
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (!fs.existsSync(args.cover)) throw new Error(`Cover image not found: ${args.cover}`);
  if (!fs.existsSync(args.notes)) throw new Error(`Review notes not found: ${args.notes}`);

  const plan = JSON.parse(fs.readFileSync(args.plan, "utf8"));
  const notes = fs.readFileSync(args.notes, "utf8").trim();
  if (notes.length < 40) throw new Error("Review notes are too short. Record concrete art style, palette, typography, spacing, and motif observations.");
  const size = getPngSize(args.cover);
  const existing = plan.design_dna || {};
  const firstSlideId = plan.slides?.[0]?.id || existing.reference_slide_id || "slide_01_cover";

  plan.design_dna = {
    status: "reviewed",
    reference_slide_id: firstSlideId,
    extracted_from_image: args.cover,
    extracted_at: new Date().toISOString(),
    cover_size: `${size.width}x${size.height}`,
    palette: inferList(notes, "Palette", existing.palette || ["reviewed palette in notes"]),
    typography: inferText(notes, "Typography", existing.typography || "reviewed typography in notes"),
    composition: inferText(notes, "Composition", existing.composition || "reviewed composition in notes"),
    illustration_style: inferText(notes, "Illustration style", existing.illustration_style || "reviewed illustration style in notes"),
    motifs: inferList(notes, "Motifs", existing.motifs || ["reviewed motif in notes"]),
    spacing: inferText(notes, "Spacing", existing.spacing || "reviewed spacing in notes"),
    review_notes: notes,
  };

  fs.mkdirSync(path.dirname(args.out), { recursive: true });
  fs.writeFileSync(args.out, `${JSON.stringify(plan, null, 2)}\n`);
  console.log(`Updated design_dna in ${args.out}`);
}

main();
