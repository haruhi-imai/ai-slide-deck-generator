#!/usr/bin/env node
/**
 * build_pptx.js — フルブリード画像スライドをPPTXに組版する再利用スクリプト
 *
 * 各スライドが「1枚で完結した画像（タイトル・本文・装飾すべて焼き込み済み）」
 * である前提で、画像を等倍・無加工でスライド全面に敷き詰める。
 *
 * 重要: 画像の実アスペクト比を自動検出し、それに合わせてスライドの
 * キャンバスサイズを決める。16:9などの既存レイアウトに無理やり cover/contain
 * すると、上下や左右がクロップされ、画像内に焼き込まれた下部バナーや
 * タイトルが切れる事故が起きる（実運用で実際に発生した失敗）。
 *
 * 使い方:
 *   NODE_PATH=$(npm root -g) node build_pptx.js \
 *     --dir /path/to/png_folder \
 *     --out /path/to/output.pptx \
 *     [--pattern "slide_*.png"] \
 *     [--title "プレゼンタイトル"] \
 *     [--author "your-name"]
 *
 * 依存: npm install -g pptxgenjs
 */

const fs = require("fs");
const path = require("path");

function parseArgs(argv) {
  const args = { pattern: "*.png", title: "", author: "ai-slide-deck-generator" };
  for (let i = 0; i < argv.length; i++) {
    const key = argv[i];
    if (key === "--dir") args.dir = argv[++i];
    else if (key === "--out") args.out = argv[++i];
    else if (key === "--pattern") args.pattern = argv[++i];
    else if (key === "--title") args.title = argv[++i];
    else if (key === "--author") args.author = argv[++i];
  }
  if (!args.dir || !args.out) {
    console.error(
      "Usage: node build_pptx.js --dir <png_folder> --out <output.pptx> [--pattern glob] [--title T] [--author A]"
    );
    process.exit(1);
  }
  return args;
}

// PNG IHDRチャンクから幅・高さを直接読む（追加npm依存を増やさないため）
function getPngSize(filePath) {
  const buf = Buffer.alloc(24);
  const fd = fs.openSync(filePath, "r");
  fs.readSync(fd, buf, 0, 24, 0);
  fs.closeSync(fd);
  const isPng =
    buf.readUInt32BE(0) === 0x89504e47 || buf.slice(0, 8).toString("hex") === "89504e470d0a1a0a";
  if (!isPng) throw new Error(`${filePath} はPNGではありません`);
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  return { width, height };
}

function globSimple(dir, pattern) {
  // シンプルなワイルドカード対応（* のみ）。ファイル名昇順ソート = 出力順。
  const regex = new RegExp(
    "^" + pattern.split("*").map((s) => s.replace(/[.+?^${}()|[\]\\]/g, "\\$&")).join(".*") + "$"
  );
  return fs
    .readdirSync(dir)
    .filter((f) => regex.test(f))
    .sort()
    .map((f) => path.join(dir, f));
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const pptxgen = require("pptxgenjs");

  const files = globSimple(args.dir, args.pattern);
  if (files.length === 0) {
    console.error(`一致するファイルが見つかりません: ${args.dir}/${args.pattern}`);
    process.exit(1);
  }

  // 1枚目の画像から比率を決定し、全スライド共通のキャンバスサイズにする
  const { width, height } = getPngSize(files[0]);
  const ratio = width / height;
  const SLIDE_W = 12; // in
  const SLIDE_H = SLIDE_W / ratio;

  console.log(
    `検出比率: ${width}x${height} (${ratio.toFixed(3)}) → スライドサイズ ${SLIDE_W}in x ${SLIDE_H.toFixed(3)}in`
  );

  let pres = new pptxgen();
  pres.defineLayout({ name: "AUTO_RATIO", width: SLIDE_W, height: SLIDE_H });
  pres.layout = "AUTO_RATIO";
  pres.author = args.author;
  if (args.title) pres.title = args.title;

  for (const file of files) {
    const { width: w, height: h } = getPngSize(file);
    const thisRatio = w / h;
    if (Math.abs(thisRatio - ratio) > 0.02) {
      console.warn(
        `警告: ${path.basename(file)} の比率(${thisRatio.toFixed(3)})が1枚目と異なります。歪みが出る可能性があります。`
      );
    }
    const slide = pres.addSlide();
    slide.addImage({ path: file, x: 0, y: 0, w: SLIDE_W, h: SLIDE_H });
  }

  await pres.writeFile({ fileName: args.out });
  console.log(`完了: ${args.out}（${files.length}枚）`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
