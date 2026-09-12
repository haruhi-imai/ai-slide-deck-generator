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
const {
  detectCompanyStyle,
  companyStyleForPlan,
  mergeStyleIntoDesignDna,
} = require("./company_style");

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

function uniqueNonEmpty(items) {
  return [...new Set(items.map((item) => String(item || "").trim()).filter(Boolean))];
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

function inferDeckType(brief) {
  if (includesAny(brief, ["企業説明", "会社説明", "会社紹介", "採用", "就活"])) return "company-overview";
  if (includesAny(brief, ["研修", "トレーニング", "講座", "教育"])) return "training";
  if (includesAny(brief, ["提案", "営業", "pitch", "proposal"])) return "proposal";
  return "general";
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

function normalizeDigits(text) {
  const fullWidth = "０１２３４５６７８９";
  return String(text).replace(/[０-９]/g, (char) => String(fullWidth.indexOf(char)));
}

function inferRequestedCount(brief) {
  const normalized = normalizeDigits(brief);
  const digitMatch = normalized.match(/([0-9]{1,2})\s*(枚|ページ|頁|slides?|p)/i);
  if (digitMatch) {
    const count = Number(digitMatch[1]);
    if (count >= 1 && count <= 60) return count;
  }

  const japaneseNumbers = new Map([
    ["一", 1],
    ["二", 2],
    ["三", 3],
    ["四", 4],
    ["五", 5],
    ["六", 6],
    ["七", 7],
    ["八", 8],
    ["九", 9],
    ["十", 10],
  ]);
  const jpMatch = normalized.match(/([一二三四五六七八九十])\s*(枚|ページ|頁)/);
  if (jpMatch) return japaneseNumbers.get(jpMatch[1]) || null;
  return null;
}

function inferIllustrationRole(route, visualType) {
  if (route === "image-full-bleed") return "full-bleed-scene";
  if (visualType === "cover") return "full-bleed-scene";
  if (visualType === "chart" || visualType === "table") return "generated-infographic-illustration";
  if (visualType === "source") return "editorial-spot-scene";
  if (visualType === "flow" || visualType === "timeline" || visualType === "matrix" || visualType === "diagram") {
    return "business-metaphor-scene";
  }
  return "right-side-hero-scene";
}

function inferImage2VisualRole(route, illustrationRole) {
  if (route === "image-full-bleed") return "full-slide-illustration";
  if (illustrationRole === "generated-infographic-illustration") return "generated-diagram-illustration";
  if (illustrationRole === "editorial-spot-scene") return "editorial-spot-illustration";
  if (illustrationRole === "business-metaphor-scene") return "visual-metaphor";
  if (illustrationRole === "environment-background") return "background-art";
  return "hero-illustration";
}

function inferLayoutPattern(visualType, index) {
  if (index === 0 || visualType === "cover") return "cover-hero";
  if (visualType === "cards") return "three-takeaways";
  if (visualType === "table" || visualType === "chart") return "portfolio-chart";
  if (visualType === "flow" || visualType === "timeline") return "process-flow";
  if (visualType === "matrix") return "comparison";
  if (visualType === "diagram") return "map-network";
  if (visualType === "quote" || visualType === "closing") return "talk-track";
  if (visualType === "source") return "source-note";
  return "three-takeaways";
}

function defaultSlideCount(factCheckRequired, deckType) {
  if (deckType === "company-overview") return 10;
  if (factCheckRequired) return 8;
  return 6;
}

function makeQualityScores(factCheckRequired, isReferenceSlide) {
  const base = isReferenceSlide ? 9 : 8;
  return {
    message_clarity: base,
    illustration_strength: base,
    visual_consistency: base,
    text_discipline: base,
    fact_readiness: isReferenceSlide ? 9 : factCheckRequired ? 8 : 10,
  };
}

function makeSlide(id, title, message, route, visualType, requiredText, factCheck, riskFlags, qaNotes, index, designReference) {
  const illustrationRole = inferIllustrationRole(route, visualType);
  const layoutPattern = inferLayoutPattern(visualType, index);
  return {
    id,
    title,
    message,
    route,
    visual_type: visualType,
    layout_pattern: layoutPattern,
    design_reference: designReference,
    main_message: message,
    required_text: uniqueNonEmpty(requiredText),
    facts: [],
    fact_check: factCheck,
    image2_required: true,
    image2_visual_role: inferImage2VisualRole(route, illustrationRole),
    serious_illustration_required: true,
    illustration_role: illustrationRole,
    illustration_area_target: route === "image-full-bleed" ? ">=70%" : index === 0 ? ">=50%" : ">=30%",
    quality_scores: makeQualityScores(factCheck === "required", index === 0),
    rework_notes: [],
    risk_flags: riskFlags,
    qa_notes: qaNotes,
  };
}

function buildSlides(planTitle, route, factCheckRequired, requestedCount, globalRisks, deckType) {
  const count = requestedCount || defaultSlideCount(factCheckRequired, deckType);
  const factCheck = factCheckRequired ? "required" : "not-required";
  const base =
    deckType === "company-overview"
      ? [
          ["cover", planTitle, `${planTitle}の全体像を一目で伝える`, "cover"],
          ["overview", "どんな会社か", "主要事業と提供価値を短く示す", "cards"],
          ["business", "事業領域", "サービスや事業領域を確認済み情報で整理する", "chart"],
          ["value", "顧客への価値", "顧客にどのような価値を提供する会社かを示す", "diagram"],
          ["global", "グローバル展開", "地域や拠点の広がりを確認済み情報で示す", "diagram"],
          ["japan", "日本での展開", "日本法人や国内事業の要点を確認済み情報で整理する", "cards"],
          ["strengths", "強み", "他社と比べて押さえるべき特徴を要点化する", "matrix"],
          ["recent", "最新トピック", "直近の発表や重点領域を公式情報で示す", "flow"],
          ["takeaways", "押さえるポイント", "聞き手が最後に覚えるべき3点へ絞る", "closing"],
          ["sources", "主な参照元", "公式情報・一次情報の参照先を示す", "source"],
        ]
      : [
          ["cover", planTitle, "資料全体のテーマと対象を明確にする", "cover"],
          ["overview", "全体像", "テーマの前提と重要ポイントを短く示す", "cards"],
          ["context", "背景", "なぜこのテーマが重要なのかを説明する", "diagram"],
          ["details", "主要ポイント", "理解に必要な論点を整理する", "cards"],
          ["implications", "示唆", "読み手が押さえるべき意味合いを示す", "flow"],
          ["summary", "まとめ", "最後に覚えてほしい要点を再提示する", "closing"],
        ];
  if (factCheckRequired) {
    const hasSources = base.some(([slug]) => slug === "sources");
    if (!base.some(([slug]) => slug === "facts") && deckType !== "company-overview") {
      base.splice(4, 0, ["facts", "確認すべき事実", "数値・固有名詞・出典が必要な情報を整理する", "table"]);
    }
    if (!hasSources) base.push(["sources", "主な参照元", "公式情報・一次情報の参照先を示す", "source"]);
  }

  while (base.length < count) {
    const n = base.filter(([slug]) => slug.startsWith("deep_dive")).length + 1;
    const insertAt = factCheckRequired ? Math.max(base.length - 1, 0) : base.length;
    base.splice(insertAt, 0, [
      `deep_dive_${n}`,
      `補足論点${n}`,
      "理解を深めるための追加論点を、本格イラストと短い要点で示す",
      "diagram",
    ]);
  }

  const selected = base.slice(0, count);
  if (factCheckRequired && count >= 2 && !selected.some(([slug]) => slug === "sources")) {
    selected[count - 1] = ["sources", "主な参照元", "公式情報・一次情報の参照先を示す", "source"];
  }

  return selected.map(([slug, title, message, visualType], i) => {
    const id = `slide_${String(i + 1).padStart(2, "0")}_${slugify(slug)}`;
    const designReference = i === 0 ? "self" : "slide_01_cover";
    const requiredText = i === 0 ? [planTitle, title === planTitle ? "会社説明" : title] : [title, message];
    const qaNotes = factCheckRequired
      ? [
          "事実・数値・固有名詞は生成前に公式情報で確認する",
          "出典をREADMEまたは出典スライドに残す",
          "image2/gpt-image-2で本格イラストを作り、正確な文字はPPTX側で重ねる",
          "PPTX図形・簡易アイコン・ノード線だけで本格イラストの代用にしない",
        ]
      : [
          "文字量を抑え、1スライド1メッセージにする",
          "image2/gpt-image-2でスライドごとの本格イラストを生成する",
          "1枚目の作風を以降のスライドへ継承する",
        ];
    return makeSlide(id, title, message, route, visualType, requiredText, factCheck, globalRisks, qaNotes, i, designReference);
  });
}

function makeDesignDna(referenceSlideId, title, route, deckType, companyStyle) {
  const dna = {
    status: "planned",
    reference_slide_id: referenceSlideId,
    extracted_from_image: null,
    extracted_at: null,
    cover_size: null,
    palette: ["deep neutral base", "clean white surface", "topic-specific accent", "quiet secondary accent"],
    typography: "large conclusion-style title, compact subtitle, editable body text with clear hierarchy",
    composition:
      route === "image-full-bleed"
        ? "slide 1 defines full-bleed illustration framing, title placement, footer, and whitespace"
        : "slide 1 defines a large serious illustration zone, editable text zone, footer/source strip, and card rhythm",
    illustration_style:
      deckType === "company-overview"
        ? "premium editorial business illustration with detailed consulting, technology, office, customer, and global-network scenes"
        : "premium serious illustration with detailed scenes, consistent lighting, and a clear business metaphor",
    motifs: uniqueNonEmpty([title, "large hero scene", "subtle data layer", "consistent footer/source strip"]),
    spacing: "consistent outer margins, title baseline, card gaps, and illustration safe area from slide 1",
    review_notes: "",
  };
  return mergeStyleIntoDesignDna(dna, companyStyle);
}

function makeResearchTasks(factCheckRequired, deckType) {
  if (!factCheckRequired) return [];
  const common = [
    { item: "公式会社概要・プロフィールを確認する", source_type: "official-profile", required: true },
    { item: "最新の決算資料・年次報告・統合報告書を確認する", source_type: "official-report", required: true },
    { item: "直近の公式プレスリリースやニュースを確認する", source_type: "official-news", required: true },
  ];
  if (deckType === "company-overview") {
    common.push({ item: "日本向けページや採用ページを確認し、地域情報を分けて扱う", source_type: "regional-official-page", required: true });
  }
  return common;
}

function buildPlan(args) {
  const brief = args.brief.trim();
  const route = inferRoute(brief);
  const deckType = inferDeckType(brief);
  const riskFlags = inferRisks(brief, route);
  const factCheckRequired =
    riskFlags.includes("current-facts") || riskFlags.includes("legal-financial-medical") || riskFlags.includes("external-release");
  const title = inferTitle(brief, args.title);
  const companyStyle = detectCompanyStyle(brief);
  const expectedCount = args.count || inferRequestedCount(brief) || defaultSlideCount(factCheckRequired, deckType);
  const slides = buildSlides(title, route, factCheckRequired, expectedCount, riskFlags, deckType);

  return {
    title,
    deck_type: deckType,
    audience: inferAudience(brief),
    purpose: inferPurpose(brief),
    tone: includesAny(brief, ["経営", "社外", "提案"]) ? "formal" : "clear and practical",
    route,
    fact_check_required: factCheckRequired,
    research_required: factCheckRequired,
    image2_required: true,
    serious_illustration_required: true,
    quality_gate_required: true,
    source_policy: factCheckRequired ? "official-sources" : "no-external-facts",
    expected_count: expectedCount,
    visual_style:
      companyStyle
        ? `${companyStyle.style_name || companyStyle.company} with serious image2-generated illustrations and editable verified PPTX text`
        : route === "image-full-bleed"
        ? "cohesive serious illustrated slide images"
        : "serious image2-generated illustrations with editable verified PPTX text",
    company_style: companyStyleForPlan(companyStyle),
    design_dna: makeDesignDna(slides[0].id, title, route, deckType, companyStyle),
    research_tasks: makeResearchTasks(factCheckRequired, deckType),
    risk_flags: riskFlags,
    sources: [],
    slides,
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
