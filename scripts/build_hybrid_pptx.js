#!/usr/bin/env node
/**
 * build_hybrid_pptx.js — 背景画像 + 正確なPPTXテキストで組版する
 *
 * 使い方:
 *   node scripts/build_hybrid_pptx.js --spec templates/hybrid_deck_template.json --out output/hybrid_deck.pptx
 */

const fs = require("fs");
const path = require("path");
const pptxgen = require("pptxgenjs");

const WIDE = { width: 13.333, height: 7.5 };
const AUTO_RATIO_WIDTH = 12;

function parseArgs(argv) {
  const args = { spec: "templates/hybrid_deck_template.json", out: "output/hybrid_deck.pptx" };
  for (let i = 0; i < argv.length; i++) {
    const key = argv[i];
    if (key === "--spec") args.spec = argv[++i];
    else if (key === "--out") args.out = argv[++i];
    else if (key === "--help" || key === "-h") args.help = true;
  }
  if (args.help) {
    console.log("Usage: node scripts/build_hybrid_pptx.js --spec <deck.json> --out <deck.pptx>");
    process.exit(0);
  }
  return args;
}

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function ensureDir(filePath) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
}

function getPngSize(filePath) {
  const buf = Buffer.alloc(24);
  const fd = fs.openSync(filePath, "r");
  fs.readSync(fd, buf, 0, 24, 0);
  fs.closeSync(fd);
  const signature = buf.slice(0, 8).toString("hex");
  if (signature !== "89504e470d0a1a0a") throw new Error(`${filePath} はPNGではありません`);
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

function slideSizeFor(deck) {
  if (deck.layout === "auto" && deck.slides?.[0]?.backgroundImage && fs.existsSync(deck.slides[0].backgroundImage)) {
    const { width, height } = getPngSize(deck.slides[0].backgroundImage);
    const ratio = width / height;
    return { width: AUTO_RATIO_WIDTH, height: AUTO_RATIO_WIDTH / ratio, layoutName: "HYBRID_AUTO" };
  }
  return { ...WIDE, layoutName: "HYBRID_WIDE" };
}

function addFallbackBackground(slide, width, height, theme, shapeType) {
  const bg = theme.backgroundColor || "FFFFFF";
  slide.background = { color: bg };
  slide.addShape(shapeType.rect, {
    x: 0,
    y: 0,
    w: width,
    h: height,
    fill: { color: bg },
    line: { color: bg },
  });
  slide.addShape(shapeType.line, {
    x: 0.55,
    y: height - 0.42,
    w: width - 1.1,
    h: 0,
    line: { color: "DCE3EA", width: 0.75 },
  });
}

function addBackgroundImage(slide, imagePath, width, height) {
  if (!imagePath || !fs.existsSync(imagePath)) return false;
  slide.addImage({ path: imagePath, x: 0, y: 0, w: width, h: height });
  return true;
}

function addTextBox(slide, box, theme) {
  const opts = {
    x: box.x,
    y: box.y,
    w: box.w,
    h: box.h,
    fontFace: box.fontFace || theme.fontFace || "Arial",
    fontSize: box.fontSize || 14,
    bold: Boolean(box.bold),
    italic: Boolean(box.italic),
    color: box.color || theme.bodyColor || "222222",
    align: box.align || "left",
    valign: box.valign || "top",
    margin: box.margin ?? 0,
    breakLine: false,
    fit: box.fit || "shrink",
  };

  if (box.fillColor) {
    opts.fill = { color: box.fillColor, transparency: box.fillTransparency ?? 0 };
  }
  if (box.lineColor) {
    opts.line = { color: box.lineColor, width: box.lineWidth || 1 };
  } else {
    opts.line = { color: "FFFFFF", transparency: 100 };
  }

  slide.addText(box.text || "", opts);
}

function addShapeSpec(slide, shape, theme, shapeType) {
  const type = shapeType[shape.type] || shapeType.rect;
  const opts = {
    x: shape.x,
    y: shape.y,
    w: shape.w,
    h: shape.h,
  };

  if (shape.fillColor) {
    opts.fill = {
      color: shape.fillColor,
      transparency: shape.fillTransparency ?? 0,
    };
  } else {
    opts.fill = { color: theme.backgroundColor || "FFFFFF", transparency: 100 };
  }

  if (shape.lineColor) {
    opts.line = {
      color: shape.lineColor,
      width: shape.lineWidth || 1,
      transparency: shape.lineTransparency ?? 0,
    };
  } else {
    opts.line = { color: theme.backgroundColor || "FFFFFF", transparency: 100 };
  }

  if (shape.rotate) opts.rotate = shape.rotate;
  slide.addShape(type, opts);
}

function addSlideNumber(slide, index, width, height, theme) {
  slide.addText(String(index).padStart(2, "0"), {
    x: width - 0.85,
    y: height - 0.28,
    w: 0.32,
    h: 0.12,
    fontFace: theme.fontFace || "Arial",
    fontSize: 7,
    color: "8A94A6",
    margin: 0,
    align: "right",
  });
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const deck = readJson(args.spec);
  const theme = deck.theme || {};
  const size = slideSizeFor(deck);

  const pres = new pptxgen();
  pres.defineLayout({ name: size.layoutName, width: size.width, height: size.height });
  pres.layout = size.layoutName;
  pres.author = deck.author || "ai-slide-deck-generator";
  if (deck.title) pres.title = deck.title;
  pres.lang = "ja-JP";
  pres.theme = {
    headFontFace: theme.fontFace || "Arial",
    bodyFontFace: theme.fontFace || "Arial",
    lang: "ja-JP",
  };

  if (!Array.isArray(deck.slides) || deck.slides.length === 0) {
    throw new Error("slides が空です");
  }

  for (const [index, slideSpec] of deck.slides.entries()) {
    const slide = pres.addSlide();
    const hasBg = addBackgroundImage(slide, slideSpec.backgroundImage, size.width, size.height);
    if (!hasBg) addFallbackBackground(slide, size.width, size.height, theme, pres.ShapeType);

    for (const shape of slideSpec.shapes || []) {
      addShapeSpec(slide, shape, theme, pres.ShapeType);
    }

    for (const box of slideSpec.textBoxes || []) {
      addTextBox(slide, box, theme);
    }

    if (deck.showSlideNumbers !== false) {
      addSlideNumber(slide, index + 1, size.width, size.height, theme);
    }
  }

  ensureDir(args.out);
  await pres.writeFile({ fileName: args.out });
  console.log(`完了: ${args.out}（${deck.slides.length}枚）`);
}

main().catch((err) => {
  console.error("エラー:", err.message);
  process.exit(1);
});
