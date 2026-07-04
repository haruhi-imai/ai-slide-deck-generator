#!/usr/bin/env node
/**
 * build_demo_pptx.js — APIキーなしで確認できる試作用PPTXを生成する。
 *
 * これは画像生成パイプラインの代替ではなく、PPTX出力形式と全体構成を
 * すぐ確認するためのデモ用スクリプト。
 */

const pptxgen = require("pptxgenjs");

const out = process.argv[2] || "output/recommended_trial_deck.pptx";

const pptx = new pptxgen();
pptx.layout = "LAYOUT_WIDE";
pptx.author = "ai-slide-deck-generator";
pptx.subject = "Recommended trial deck";
pptx.title = "AIスライドデッキ生成Skill 活用ガイド";
pptx.company = "ai-slide-deck-generator";
pptx.lang = "ja-JP";
pptx.theme = {
  headFontFace: "Arial",
  bodyFontFace: "Arial",
  lang: "ja-JP",
};

const C = {
  navy: "1F2A44",
  teal: "1BA6A6",
  coral: "F26B5E",
  gray: "F4F6F8",
  ink: "1B1F24",
  muted: "657083",
  white: "FFFFFF",
};

function addTitle(slide, title, subtitle) {
  slide.addText(title, {
    x: 0.55,
    y: 0.35,
    w: 8.2,
    h: 0.45,
    fontFace: "Arial",
    fontSize: 25,
    bold: true,
    color: C.navy,
    margin: 0,
    breakLine: false,
    fit: "shrink",
  });
  if (subtitle) {
    slide.addText(subtitle, {
      x: 0.57,
      y: 0.86,
      w: 7.9,
      h: 0.25,
      fontFace: "Arial",
      fontSize: 10,
      color: C.muted,
      margin: 0,
      fit: "shrink",
    });
  }
}

function addFooter(slide, index) {
  slide.addShape(pptx.ShapeType.line, {
    x: 0.55,
    y: 7.05,
    w: 12.25,
    h: 0,
    line: { color: "DCE3EA", width: 0.75 },
  });
  slide.addText(String(index).padStart(2, "0"), {
    x: 12.2,
    y: 7.12,
    w: 0.5,
    h: 0.18,
    fontSize: 8,
    color: C.muted,
    margin: 0,
    align: "right",
  });
}

function pill(slide, text, x, y, w, color) {
  slide.addShape(pptx.ShapeType.roundRect, {
    x,
    y,
    w,
    h: 0.36,
    rectRadius: 0.04,
    fill: { color },
    line: { color },
  });
  slide.addText(text, {
    x: x + 0.12,
    y: y + 0.09,
    w: w - 0.24,
    h: 0.14,
    fontSize: 8.5,
    bold: true,
    color: C.white,
    margin: 0,
    align: "center",
    fit: "shrink",
  });
}

function card(slide, title, body, x, y, w, h, color) {
  slide.addShape(pptx.ShapeType.roundRect, {
    x,
    y,
    w,
    h,
    rectRadius: 0.04,
    fill: { color: C.white },
    line: { color: "DCE3EA", width: 1 },
    shadow: { type: "outer", color: "D7DEE8", opacity: 0.18, blur: 1, angle: 45, distance: 1 },
  });
  slide.addShape(pptx.ShapeType.rect, {
    x,
    y,
    w: 0.08,
    h,
    fill: { color },
    line: { color },
  });
  slide.addText(title, {
    x: x + 0.25,
    y: y + 0.22,
    w: w - 0.45,
    h: 0.28,
    fontSize: 16,
    bold: true,
    color: C.navy,
    margin: 0,
    fit: "shrink",
  });
  slide.addText(body, {
    x: x + 0.25,
    y: y + 0.65,
    w: w - 0.45,
    h: h - 0.85,
    fontSize: 10.5,
    color: C.ink,
    breakLine: false,
    fit: "shrink",
    valign: "mid",
  });
}

function addAvatar(slide, x, y) {
  slide.addShape(pptx.ShapeType.roundRect, {
    x,
    y,
    w: 1.1,
    h: 0.85,
    rectRadius: 0.08,
    fill: { color: C.gray },
    line: { color: "CAD3DD" },
  });
  slide.addShape(pptx.ShapeType.arc, {
    x: x + 0.18,
    y: y + 0.24,
    w: 0.18,
    h: 0.18,
    line: { color: C.teal, width: 2 },
    adjustPoint: 0.2,
  });
  slide.addShape(pptx.ShapeType.arc, {
    x: x + 0.72,
    y: y + 0.24,
    w: 0.18,
    h: 0.18,
    line: { color: C.teal, width: 2 },
    adjustPoint: 0.2,
  });
  slide.addShape(pptx.ShapeType.line, {
    x: x + 0.38,
    y: y + 0.58,
    w: 0.35,
    h: 0,
    line: { color: C.coral, width: 2 },
  });
}

function bulletList(slide, items, x, y, w, color = C.teal) {
  items.forEach((item, i) => {
    const yy = y + i * 0.48;
    slide.addShape(pptx.ShapeType.ellipse, {
      x,
      y: yy + 0.05,
      w: 0.18,
      h: 0.18,
      fill: { color },
      line: { color },
    });
    slide.addText(item, {
      x: x + 0.32,
      y: yy,
      w,
      h: 0.28,
      fontSize: 12,
      color: C.ink,
      margin: 0,
      fit: "shrink",
    });
  });
}

let slide = pptx.addSlide();
slide.background = { color: C.white };
slide.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 13.33, h: 7.5, fill: { color: C.white }, line: { color: C.white } });
slide.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 0.16, h: 7.5, fill: { color: C.teal }, line: { color: C.teal } });
slide.addText("AIスライドデッキ生成Skill\n活用ガイド", {
  x: 0.75,
  y: 1.55,
  w: 7.2,
  h: 1.35,
  fontSize: 34,
  bold: true,
  color: C.navy,
  margin: 0,
  fit: "shrink",
});
slide.addText("Claude Codeで設計し、ChatGPT系プラグインで画像化する", {
  x: 0.78,
  y: 3.15,
  w: 6.6,
  h: 0.35,
  fontSize: 15,
  color: C.ink,
  margin: 0,
  fit: "shrink",
});
pill(slide, "おすすめ構成・試作用デッキ", 0.8, 3.75, 2.55, C.coral);
slide.addShape(pptx.ShapeType.roundRect, { x: 8.8, y: 1.55, w: 3.3, h: 3.6, rectRadius: 0.06, fill: { color: C.gray }, line: { color: "DCE3EA" } });
addAvatar(slide, 9.9, 2.7);
addFooter(slide, 1);

slide = pptx.addSlide();
addTitle(slide, "このSkillで実現すること", "ラフな構成からPPTX納品までを、同じ手順で進める");
["要件整理", "画像プロンプト設計", "PNG生成", "PPTX化"].forEach((t, i) => {
  card(slide, t, ["目的・対象者・枚数を決める", "1枚ごとの生成指示に変換", "9〜11枚ずつ安定して生成", "比率を保って組版"][i], 0.75 + i * 3.05, 2.2, 2.55, 2.0, [C.navy, C.teal, C.coral, C.teal][i]);
  if (i < 3) slide.addText("→", { x: 3.35 + i * 3.05, y: 2.95, w: 0.3, h: 0.2, fontSize: 20, color: C.muted, margin: 0 });
});
slide.addShape(pptx.ShapeType.roundRect, { x: 2.55, y: 5.45, w: 8.2, h: 0.62, rectRadius: 0.04, fill: { color: "E7F6F6" }, line: { color: "BDE8E8" } });
slide.addText("毎回同じ手順で、見た目の揃った資料を作る", { x: 2.85, y: 5.65, w: 7.6, h: 0.18, fontSize: 14, bold: true, color: C.teal, margin: 0, align: "center" });
addFooter(slide, 2);

slide = pptx.addSlide();
addTitle(slide, "標準ワークフロー", "大量生成の失敗を避けるため、生成と検収を分ける");
card(slide, "1 設計", "prompts.mdを作る", 0.9, 1.75, 2.55, 1.5, C.navy);
card(slide, "2 生成", "9〜11枚ずつPNG化", 3.8, 1.75, 2.55, 1.5, C.teal);
card(slide, "3 検収", "枚数・解像度・文字崩れを確認", 6.7, 1.75, 2.55, 1.5, C.coral);
card(slide, "4 組版", "クロップなしでPPTX化", 9.6, 1.75, 2.55, 1.5, C.teal);
slide.addShape(pptx.ShapeType.roundRect, { x: 1.55, y: 4.45, w: 10.2, h: 1.1, rectRadius: 0.04, fill: { color: "FFF0EE" }, line: { color: "FFD2CC" } });
slide.addText("注意: 大量生成は必ず分割", { x: 2.0, y: 4.77, w: 9.3, h: 0.25, fontSize: 18, bold: true, color: C.coral, align: "center", margin: 0 });
addFooter(slide, 3);

slide = pptx.addSlide();
addTitle(slide, "Claude CodeとChatGPT系プラグインの役割分担", "進行役と生成役を分けると、作業が安定する");
card(slide, "Claude Code", "要件整理\n構成作成\nプロンプト設計\n検収\nPPTX化", 1.25, 1.55, 4.8, 4.6, C.navy);
card(slide, "ChatGPT系プラグイン", "画像生成\n必要に応じた目視QA\n再生成候補の作成", 7.25, 1.55, 4.8, 4.6, C.teal);
slide.addText("＋", { x: 6.42, y: 3.35, w: 0.5, h: 0.3, fontSize: 28, bold: true, color: C.coral, margin: 0, align: "center" });
addFooter(slide, 4);

slide = pptx.addSlide();
addTitle(slide, "標準の成果物", "プロンプト、生成画像、納品ファイルを分けて管理する");
slide.addShape(pptx.ShapeType.roundRect, { x: 1.0, y: 1.45, w: 5.55, h: 4.7, rectRadius: 0.04, fill: { color: C.gray }, line: { color: "DCE3EA" } });
slide.addText("output/\n  prompts.md\n  png/\n    slide_01_cover.png\n    slide_02_goal.png\n  deck.pptx\n  qa_report.md", {
  x: 1.35,
  y: 1.85,
  w: 4.9,
  h: 3.65,
  fontFace: "Menlo",
  fontSize: 15,
  color: C.ink,
  breakLine: false,
  fit: "shrink",
});
bulletList(slide, ["プロンプト", "生成画像", "納品ファイル"], 7.2, 2.15, 4.2, C.teal);
slide.addText("生成物はgit管理せず、必要なときに作り直す", { x: 7.2, y: 4.35, w: 4.5, h: 0.5, fontSize: 16, bold: true, color: C.navy, fit: "shrink" });
addFooter(slide, 5);

slide = pptx.addSlide();
addTitle(slide, "実行前チェック", "小さく試してから本番枚数へ進める");
bulletList(slide, [
  "スライド構成が決まっている",
  "共通スタイルが定義されている",
  "APIキーまたは画像生成プラグインが使える",
  "9〜11枚単位で生成する",
  "PNGの枚数と解像度を確認する",
  "PPTXでクロップがないか確認する",
], 1.15, 1.55, 9.5, C.teal);
slide.addShape(pptx.ShapeType.roundRect, { x: 1.15, y: 5.65, w: 10.7, h: 0.72, rectRadius: 0.04, fill: { color: "FFF0EE" }, line: { color: "FFD2CC" } });
slide.addText("まずは小さく試して、問題がなければ本番枚数へ", { x: 1.45, y: 5.9, w: 10.1, h: 0.18, fontSize: 16, bold: true, color: C.coral, align: "center", margin: 0 });
addFooter(slide, 6);

pptx.writeFile({ fileName: out }).then(() => {
  console.log(`完了: ${out}`);
});
