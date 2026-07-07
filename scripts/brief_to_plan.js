#!/usr/bin/env node
/**
 * brief_to_plan.js
 *
 * Lightweight heuristic planner for ai-slide-deck-generator.
 * It turns a short user brief into a schema-compatible slide plan draft.
 * It does not invent facts; fact-heavy decks are marked for source verification.
 */

const fs = require("fs");
const path = require("path");

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    const key = argv[i];
    if (key === "--brief") args.brief = argv[++i];
    else if (key === "--out") args.out = argv[++i];
    else if (key === "--title") args.title = argv[++i];
    else if (key === "--count") args.count = Number(argv[++i]);
  }
  if (!args.brief || !args.out) {
    console.error("Usage: node scripts/brief_to_plan.js --brief <text> --out <slide_plan.json> [--title T] [--count N]");
    process.exit(1);
  }
  return args;
}

function includesAny(text, words) {
  return words.some((word) => text.toLowerCase().includes(word.toLowerCase()));
}

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 32);
}

function inferPurpose(brief) {
  if (includesAny(brief, ["研修", "トレーニング", "講座", "教育"])) return "teach";
  if (includesAny(brief, ["企業説明", "会社説明", "会社紹介", "採用", "就活"])) return "inform";
  if (includesAny(brief, ["提案", "営業", "pitch", "proposal"])) return "persuade";
  if (includesAny(brief, ["報告", "共有", "まとめ"])) return "summarize";
  return "inform";
}

function inferAudience(brief) {
  if (includesAny(brief, ["就活", "学生", "新卒"])) return "就活生・学生";
  if (includesAny(brief, ["新入社員", "社員", "社内"])) return "社員・社内関係者";
  if (includesAny(brief, ["経営", "役員", "CxO", "CEO"])) return "経営層";
  if (includesAny(brief, ["顧客", "お客様", "クライアント", "社外"])) return "顧客・社外関係者";
  return "一般読者";
}

function inferRoute(brief) {
  const factHeavy = includesAny(brief, [
    "企業説明",
    "会社説明",
    "会社紹介",
    "売上",
    "社員",
    "従業員",
    "CEO",
    "公式",
    "出典",
    "市場",
    "価格",
    "法律",
    "規制",
  ]);
  const illustration = includesAny(brief, ["イラスト", "画像", "絵", "漫画", "研修", "ワークショップ"]);
  const external = includesAny(brief, ["営業", "提案", "社外", "顧客"]);
  if (factHeavy) return "hybrid";
  if (external && illustration) return "hybrid";
  if (external) return "hybrid";
  if (illustration) return "image-full-bleed";
  return "hybrid";
}

function inferRisks(brief, route) {
  const risks = [];
  if (includesAny(brief, ["企業", "会社", "製品", "市場", "売上", "社員", "CEO", "価格"])) risks.push("current-facts");
  if (includesAny(brief, ["ロゴ", "ブランド", "商標"])) risks.push("brand-logo");
  if (includesAny(brief, ["表", "比較表", "一覧"])) risks.push("dense-table");
  if (includesAny(brief, ["社外", "公開", "顧客", "提案"])) risks.push("external-release");
  if (includesAny(brief, ["法律", "規制", "金融", "医療", "投資"])) risks.push("legal-financial-medical");
  if (includesAny(brief, ["詳細", "長文", "引用"])) risks.push("text-heavy");
  if (route === "hybrid") risks.push("needs-post-editing");
  return [...new Set(risks)];
}

function inferTitle(brief, explicitTitle) {
  if (explicitTitle) return explicitTitle;
  const cleaned = brief
    .replace(/を?作って.*$/, "")
    .replace(/スライド|資料|PPTX|pptx/g, "")
    .replace(/の+$/g, "")
    .trim();
  if (cleaned) return cleaned;
  return "スライドデッキ";
}

function makeSlide(id, title, message, route, visualType, requiredText, factCheck, riskFlags, qaNotes) {
  return {
    id,
    title,
    message,
    route,
    visual_type: visualType,
    required_text: requiredText,
    facts: [],
    fact_check: factCheck,
    image2_required: true,
    image2_visual_role: route === "image-full-bleed" ? "full-slide" : "background-or-hero-visual",
    risk_flags: riskFlags,
    qa_notes: qaNotes,
  };
}

function buildSlides(planTitle, route, factCheckRequired, requestedCount, globalRisks) {
  const count = requestedCount || (factCheckRequired ? 8 : 6);
  const factCheck = factCheckRequired ? "required" : "not-required";
  const base = [
    ["cover", planTitle, "資料全体のテーマと対象を明確にする", "cover"],
    ["overview", "全体像", "テーマの前提と重要ポイントを短く示す", "cards"],
    ["context", "背景", "なぜこのテーマが重要なのかを説明する", "diagram"],
    ["details", "主要ポイント", "理解に必要な論点を整理する", "cards"],
    ["implications", "示唆", "読み手が押さえるべき意味合いを示す", "flow"],
    ["summary", "まとめ", "最後に覚えてほしい要点を再提示する", "closing"],
  ];
  if (factCheckRequired) {
    base.splice(4, 0, ["facts", "確認すべき事実", "数値・固有名詞・出典が必要な情報を整理する", "table"]);
    base.push(["sources", "主な参照元", "公式情報・一次情報の参照先を示す", "source"]);
  }

  return base.slice(0, count).map(([slug, title, message, visualType], i) => {
    const id = `slide_${String(i + 1).padStart(2, "0")}_${slugify(slug)}`;
    const requiredText = i === 0 ? [planTitle, title] : [title, message];
    const qaNotes = factCheckRequired
      ? [
          "事実・数値・固有名詞は生成前に公式情報で確認する",
          "出典をREADMEまたは出典スライドに残す",
          "image2/gpt-image-2は背景・主役ビジュアル・簡潔な図解素材に使い、正確な文字はPPTX側で重ねる",
        ]
      : ["文字量を抑え、1スライド1メッセージにする", "image2/gpt-image-2でスライド画像または主要ビジュアルを生成する"];
    return makeSlide(id, title, message, route, visualType, requiredText, factCheck, globalRisks, qaNotes);
  });
}

function buildPlan(args) {
  const brief = args.brief.trim();
  const route = inferRoute(brief);
  const riskFlags = inferRisks(brief, route);
  const factCheckRequired =
    riskFlags.includes("current-facts") || riskFlags.includes("legal-financial-medical") || riskFlags.includes("external-release");
  const title = inferTitle(brief, args.title);

  return {
    title,
    audience: inferAudience(brief),
    purpose: inferPurpose(brief),
    tone: includesAny(brief, ["経営", "社外", "提案"]) ? "formal" : "clear and practical",
    route,
    fact_check_required: factCheckRequired,
    research_required: factCheckRequired,
    image2_required: true,
    source_policy: factCheckRequired ? "official-sources" : "no-external-facts",
    expected_count: args.count || (factCheckRequired ? 8 : 6),
    visual_style: route === "image-full-bleed" ? "cohesive illustrated slide images" : "image2-generated visuals with editable verified PPTX text",
    risk_flags: riskFlags,
    sources: [],
    slides: buildSlides(title, route, factCheckRequired, args.count, riskFlags),
  };
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const plan = buildPlan(args);
  fs.mkdirSync(path.dirname(args.out), { recursive: true });
  fs.writeFileSync(args.out, `${JSON.stringify(plan, null, 2)}\n`);
  console.log(`Wrote ${args.out}`);
  console.log(`route=${plan.route}, fact_check_required=${plan.fact_check_required}, slides=${plan.slides.length}`);
}

main();
