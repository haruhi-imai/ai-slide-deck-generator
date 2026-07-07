#!/usr/bin/env node
/**
 * build_editable_pptx.js
 *
 * Build a simple editable PPTX from a slide plan JSON. This is a conservative
 * fallback for factual or text-sensitive decks where image text rendering is risky.
 */

const fs = require("fs");
const path = require("path");
const PptxGenJS = require("pptxgenjs");

function parseArgs(argv) {
  const args = { author: "ai-slide-deck-generator", draftOk: false };
  for (let i = 0; i < argv.length; i++) {
    const key = argv[i];
    if (key === "--plan") args.plan = argv[++i];
    else if (key === "--out") args.out = argv[++i];
    else if (key === "--images") args.images = argv[++i];
    else if (key === "--author") args.author = argv[++i];
    else if (key === "--draft-ok") args.draftOk = true;
  }
  if (!args.plan || !args.out) {
    console.error("Usage: node scripts/build_editable_pptx.js --plan <slide_plan.json> --out <deck.pptx> --images <images_dir> [--author A] [--draft-ok]");
    process.exit(1);
  }
  return args;
}

function readPlan(file) {
  const plan = JSON.parse(fs.readFileSync(file, "utf8"));
  if (!plan.title || !Array.isArray(plan.slides) || plan.slides.length === 0) {
    throw new Error("Invalid slide plan: missing title or slides");
  }
  return plan;
}

function addText(slide, text, x, y, w, h, opts = {}) {
  slide.addText(text, {
    x,
    y,
    w,
    h,
    fontFace: "Hiragino Sans",
    fontSize: opts.fontSize || 14,
    bold: opts.bold || false,
    color: opts.color || "222222",
    align: opts.align || "left",
    valign: opts.valign || "top",
    fit: "shrink",
    margin: opts.margin ?? 0.05,
    breakLine: false,
  });
}

function addRect(slide, x, y, w, h, color, line = color) {
  slide.addShape("rect", {
    x,
    y,
    w,
    h,
    fill: { color },
    line: { color, width: 1 },
  });
}

function addPill(slide, text, x, y, w, color) {
  slide.addShape("roundRect", {
    x,
    y,
    w,
    h: 0.28,
    fill: { color },
    line: { color, width: 1 },
  });
  addText(slide, text, x + 0.06, y + 0.06, w - 0.12, 0.12, {
    fontSize: 7,
    bold: true,
    color: "FFFFFF",
    align: "center",
    margin: 0,
  });
}

function listPngs(dir) {
  if (!dir || !fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((file) => file.toLowerCase().endsWith(".png"))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" }))
    .map((file) => path.join(dir, file));
}

function findSlideImage(images, slide, index) {
  if (!images.length) return null;
  const id = slide.id || "";
  const ordinal = String(index + 1).padStart(2, "0");
  return (
    images.find((file) => path.basename(file, ".png") === id) ||
    images.find((file) => path.basename(file).includes(id)) ||
    images.find((file) => path.basename(file).includes(`slide_${ordinal}`)) ||
    images[index] ||
    null
  );
}

function addImageOrPlaceholder(slide, imagePath, x, y, w, h, colors, label) {
  if (imagePath && fs.existsSync(imagePath)) {
    slide.addImage({ path: imagePath, x, y, w, h });
    return;
  }
  addRect(slide, x, y, w, h, "EFEAF7", "C8BED8");
  addText(slide, label, x + 0.18, y + 0.18, Math.max(w - 0.36, 0.2), 0.4, {
    fontSize: 12,
    bold: true,
    color: colors.purple,
    margin: 0,
  });
}

function buildDeck(plan, args) {
  const images = listPngs(args.images);
  if (plan.image2_required && images.length === 0 && !args.draftOk) {
    throw new Error("This plan requires image2/gpt-image assets. Pass --images <images_dir>, or use --draft-ok for a non-final skeleton.");
  }

  const pptx = new PptxGenJS();
  pptx.layout = "LAYOUT_WIDE";
  pptx.author = args.author;
  pptx.company = args.author;
  pptx.subject = "Editable slide plan deck";
  pptx.title = plan.title;
  pptx.lang = "ja-JP";
  pptx.theme = {
    headFontFace: "Hiragino Sans",
    bodyFontFace: "Hiragino Sans",
    lang: "ja-JP",
  };

  const colors = {
    ink: "18161F",
    purple: "8F00FF",
    pale: "F6F3FB",
    hair: "DED9E8",
    muted: "666271",
    teal: "00A6A6",
    amber: "F7B500",
    coral: "FF5A5F",
  };

  // Treat the cover as the design anchor: the same palette, title rhythm,
  // pill labels, margins, and footer numbering are reused on later slides.
  plan.slides.forEach((item, index) => {
    const slide = pptx.addSlide();
    slide.background = { color: index === 0 ? colors.ink : "FFFFFF" };
    const dark = index === 0;
    addRect(slide, 0, 0, 13.333, 0.13, colors.purple);
    const imagePath = findSlideImage(images, item, index);

    if (dark) {
      addImageOrPlaceholder(slide, imagePath, 6.25, 0.0, 7.08, 7.5, colors, "image2 serious illustration required");
      addRect(slide, 0, 0, 6.68, 7.5, colors.ink);
      addRect(slide, 6.42, 0, 0.28, 7.5, colors.ink, colors.ink);
      addText(slide, plan.title, 0.8, 1.22, 5.45, 0.78, { fontSize: 31, bold: true, color: "FFFFFF", margin: 0 });
      addText(slide, item.message || "", 0.84, 2.3, 5.1, 0.58, { fontSize: 14, color: "E8E4F0", margin: 0 });
      addPill(slide, plan.route, 0.86, 5.72, 1.5, colors.purple);
      addText(slide, `Audience: ${plan.audience}`, 0.86, 6.18, 4.0, 0.18, { fontSize: 8.5, color: "D8D2E4", margin: 0 });
      addText(slide, "01", 12.08, 6.98, 0.42, 0.2, { fontSize: 8, bold: true, color: "FFFFFF", align: "right", margin: 0 });
      return;
    }

    addText(slide, String(index + 1).padStart(2, "0"), 0.72, 0.68, 0.38, 0.18, {
      fontSize: 8,
      bold: true,
      color: colors.purple,
      margin: 0,
    });
    addText(slide, item.title, 0.72, 0.96, 5.72, 0.44, { fontSize: 24, bold: true, color: colors.ink, margin: 0 });
    addText(slide, item.message, 0.74, 1.56, 5.72, 0.42, { fontSize: 10.5, color: colors.muted, margin: 0 });
    addPill(slide, item.route, 10.15, 0.96, 1.28, colors.purple);
    addPill(slide, item.visual_type, 11.58, 0.96, 1.08, colors.teal);

    addImageOrPlaceholder(slide, imagePath, 6.62, 1.72, 6.1, 5.05, colors, "image2 serious illustration required");

    addRect(slide, 0.78, 2.26, 5.35, 2.0, colors.pale, colors.hair);
    addText(slide, "Required text", 1.06, 2.54, 2.0, 0.22, { fontSize: 9.5, bold: true, color: colors.ink, margin: 0 });
    const bulletText = (item.required_text || []).map((line) => `• ${line}`).join("\n");
    addText(slide, bulletText || "• TBD", 1.06, 2.92, 4.7, 0.95, { fontSize: 11.5, color: colors.ink, margin: 0.02 });

    const facts = (item.facts || []).map((fact) => `• ${fact.claim}${fact.source_label ? ` (${fact.source_label})` : ""}`).join("\n");
    addRect(slide, 0.78, 4.52, 5.35, 1.42, "FFFFFF", colors.hair);
    addText(slide, "Verified facts", 1.06, 4.78, 2.0, 0.22, { fontSize: 9.5, bold: true, color: colors.ink, margin: 0 });
    addText(slide, facts || "• 公式情報確認後に記載", 1.06, 5.12, 4.7, 0.52, { fontSize: 9.5, color: colors.ink, margin: 0.02 });

    if ((item.risk_flags || []).length > 0) {
      addText(slide, `Risk: ${(item.risk_flags || []).join(", ")}`, 0.82, 6.42, 10.5, 0.18, {
        fontSize: 7.4,
        color: colors.coral,
        margin: 0,
      });
    }
    addText(slide, String(index + 1).padStart(2, "0"), 12.08, 6.98, 0.42, 0.2, {
      fontSize: 8,
      bold: true,
      color: colors.ink,
      align: "right",
      margin: 0,
    });
  });

  return pptx;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const plan = readPlan(args.plan);
  fs.mkdirSync(path.dirname(args.out), { recursive: true });
  const pptx = buildDeck(plan, args);
  await pptx.writeFile({ fileName: args.out });
  console.log(`Wrote ${args.out}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
