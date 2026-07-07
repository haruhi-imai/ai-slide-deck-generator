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
  const args = { author: "ai-slide-deck-generator" };
  for (let i = 0; i < argv.length; i++) {
    const key = argv[i];
    if (key === "--plan") args.plan = argv[++i];
    else if (key === "--out") args.out = argv[++i];
    else if (key === "--author") args.author = argv[++i];
  }
  if (!args.plan || !args.out) {
    console.error("Usage: node scripts/build_editable_pptx.js --plan <slide_plan.json> --out <deck.pptx> [--author A]");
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

function buildDeck(plan, args) {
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

    if (dark) {
      addText(slide, plan.title, 0.8, 1.22, 7.8, 0.78, { fontSize: 34, bold: true, color: "FFFFFF", margin: 0 });
      addText(slide, item.message || "", 0.84, 2.3, 7.4, 0.4, { fontSize: 15, color: "E8E4F0", margin: 0 });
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
    addText(slide, item.title, 0.72, 0.96, 8.5, 0.44, { fontSize: 24, bold: true, color: colors.ink, margin: 0 });
    addText(slide, item.message, 0.74, 1.56, 9.4, 0.32, { fontSize: 11, color: colors.muted, margin: 0 });
    addPill(slide, item.route, 10.15, 0.96, 1.28, colors.purple);
    addPill(slide, item.visual_type, 11.58, 0.96, 1.08, colors.teal);

    addRect(slide, 0.78, 2.26, 5.7, 3.3, colors.pale, colors.hair);
    addText(slide, "Required text", 1.06, 2.54, 2.0, 0.22, { fontSize: 10, bold: true, color: colors.ink, margin: 0 });
    const bulletText = (item.required_text || []).map((line) => `• ${line}`).join("\n");
    addText(slide, bulletText || "• TBD", 1.06, 2.98, 5.0, 1.7, { fontSize: 13, color: colors.ink, margin: 0.02 });

    addRect(slide, 6.92, 2.26, 5.55, 3.3, "FFFFFF", colors.hair);
    addText(slide, "QA notes", 7.2, 2.54, 2.0, 0.22, { fontSize: 10, bold: true, color: colors.ink, margin: 0 });
    const qaText = (item.qa_notes || []).map((line) => `• ${line}`).join("\n");
    addText(slide, qaText || "• Review manually", 7.2, 2.98, 4.85, 1.7, { fontSize: 11.5, color: colors.ink, margin: 0.02 });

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
