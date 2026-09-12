#!/usr/bin/env node
/**
 * quality_gate.js
 *
 * Build a quality gate report for a generated slide deck. The checks are
 * intentionally conservative: they enforce the skill's planning contract and
 * surface anything that must be reviewed or rebuilt before delivery.
 */

const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");

const SCORE_KEYS = [
  "message_clarity",
  "illustration_strength",
  "visual_consistency",
  "text_discipline",
  "fact_readiness",
];
const DESIGN_DNA_KEYS = ["reference_slide_id", "palette", "typography", "composition", "illustration_style", "motifs", "spacing"];

function parseArgs(argv) {
  const args = { expectedCount: null, visualReviewed: false, preflight: false };
  for (let i = 0; i < argv.length; i++) {
    const key = argv[i];
    if (key === "--plan") args.plan = argv[++i];
    else if (key === "--pptx") args.pptx = argv[++i];
    else if (key === "--images") args.images = argv[++i];
    else if (key === "--out") args.out = argv[++i];
    else if (key === "--expected-count") args.expectedCount = Number(argv[++i]);
    else if (key === "--visual-reviewed") args.visualReviewed = true;
    else if (key === "--preflight") args.preflight = true;
  }
  if (!args.plan || !args.out) {
    console.error("Usage: node scripts/quality_gate.js --plan slide_plan.json --out quality_gate.md [--pptx deck.pptx] [--images images_dir] [--expected-count N] [--visual-reviewed] [--preflight]");
    process.exit(1);
  }
  return args;
}

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

function listPngs(dir) {
  if (!dir || !fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((file) => file.toLowerCase().endsWith(".png"))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" }))
    .map((file) => path.join(dir, file));
}

function pptxSlideCount(file) {
  if (!file || !fs.existsSync(file)) return null;
  const buf = fs.readFileSync(file);
  const header = buf.subarray(0, 4).toString("hex");
  if (header !== "504b0304") return null;
  const text = buf.toString("latin1");
  const matches = text.match(/ppt\/slides\/slide[0-9]+\.xml/g) || [];
  return new Set(matches).size;
}

function unzipList(file) {
  const res = spawnSync("unzip", ["-Z", "-1", file], { encoding: "utf8" });
  if (res.status !== 0) return null;
  return res.stdout.split(/\r?\n/).filter(Boolean);
}

function unzipText(file, entry) {
  const res = spawnSync("unzip", ["-p", file, entry], { encoding: "utf8", maxBuffer: 8 * 1024 * 1024 });
  if (res.status !== 0) return null;
  return res.stdout;
}

function parsePresentationSize(file) {
  const xml = unzipText(file, "ppt/presentation.xml");
  if (!xml) return { cx: 12192000, cy: 6858000 };
  const match = xml.match(/<p:sldSz[^>]*\scx="([0-9]+)"[^>]*\scy="([0-9]+)"/);
  if (!match) return { cx: 12192000, cy: 6858000 };
  return { cx: Number(match[1]), cy: Number(match[2]) };
}

function parsePictureAreas(slideXml, slideSize) {
  if (!slideXml) return [];
  const pics = slideXml.match(/<p:pic[\s\S]*?<\/p:pic>/g) || [];
  return pics.map((pic) => {
    const extMatches = [...pic.matchAll(/<a:ext[^>]*\scx="([0-9]+)"[^>]*\scy="([0-9]+)"/g)];
    if (extMatches.length === 0) return 0;
    const areas = extMatches.map((match) => (Number(match[1]) * Number(match[2])) / (slideSize.cx * slideSize.cy));
    return Math.max(...areas);
  });
}

function inspectPptxImages(file) {
  if (!file || !fs.existsSync(file)) return null;
  const entries = unzipList(file);
  if (!entries) return { error: "unzip command failed or is unavailable" };
  const slideSize = parsePresentationSize(file);
  const slideEntries = entries
    .filter((entry) => /^ppt\/slides\/slide[0-9]+\.xml$/.test(entry))
    .sort((a, b) => Number(a.match(/slide([0-9]+)/)[1]) - Number(b.match(/slide([0-9]+)/)[1]));
  const media = entries.filter((entry) => /^ppt\/media\/.+\.(png|jpg|jpeg)$/i.test(entry));
  const slides = slideEntries.map((entry) => {
    const xml = unzipText(file, entry);
    const areas = parsePictureAreas(xml, slideSize);
    return {
      entry,
      picture_count: areas.length,
      largest_picture_area: areas.length ? Math.max(...areas) : 0,
    };
  });
  return { media_count: media.length, slides };
}

function hasPromptFile(planPath) {
  const dir = path.dirname(planPath);
  return ["image_prompts.md", "prompts.md", "image2_prompts.md"].some((name) => fs.existsSync(path.join(dir, name)));
}

function addFinding(findings, severity, item, detail, fix = "") {
  findings.push({ severity, item, detail, fix });
}

function slideScoreIssues(slide, threshold) {
  const scores = slide.quality_scores || {};
  return SCORE_KEYS.filter((key) => !Number.isInteger(scores[key]) || scores[key] < threshold);
}

function duplicateItems(items) {
  const seen = new Set();
  const duplicates = new Set();
  (items || []).forEach((item) => {
    const normalized = String(item || "").trim();
    if (!normalized) return;
    if (seen.has(normalized)) duplicates.add(normalized);
    seen.add(normalized);
  });
  return [...duplicates];
}

function parseAreaTarget(value) {
  const match = String(value || "").match(/([0-9]+)/);
  return match ? Number(match[1]) : null;
}

function isHybridPlan(plan, slides) {
  return plan.route === "hybrid" || slides.some((slide) => slide.route === "hybrid");
}

function hasLayoutZones(slide) {
  return Boolean(slide.layout_zones || slide.text_zones || slide.visual_focus_zone || slide.avoid_zones);
}

function hasAntiTemplateEvidence(slide) {
  if (typeof slide.anti_template_role === "string" && slide.anti_template_role.trim().length > 0) return true;
  const notes = []
    .concat(Array.isArray(slide.qa_notes) ? slide.qa_notes : [])
    .concat(Array.isArray(slide.rework_notes) ? slide.rework_notes : [])
    .join(" ");
  return /template|テンプレ|反復|layout|レイアウト|rework|reworked|vertical|big|chart|right|center|bottom|rail|split|panel/i.test(notes);
}

function checkLayoutSafety(plan, slides, findings) {
  const hybrid = isHybridPlan(plan, slides);
  if (hybrid && (!plan.layout_contract || typeof plan.layout_contract !== "object")) {
    addFinding(
      findings,
      "FAIL",
      "layout_contract",
      "Hybrid deck is missing a top-level layout_contract",
      "Define text rendering, background mode, validation method, and rules for text/visual separation."
    );
  }

  const run = { pattern: null, count: 0, start: 0 };
  slides.forEach((slide, index) => {
    const label = slide.id || `slide_${index + 1}`;
    const pattern = slide.layout_pattern || "";
    if (hybrid && !hasLayoutZones(slide)) {
      addFinding(
        findings,
        "FAIL",
        label,
        "Missing layout/text/visual zones for hybrid slide",
        "Add layout_zones or text_zones plus visual_focus_zone/avoid_zones so text cannot drift into the artwork."
      );
    }
    if (hybrid && !hasAntiTemplateEvidence(slide)) {
      addFinding(
        findings,
        "WARN",
        label,
        "Missing anti_template_role or QA note",
        "Record how this slide differs from adjacent slides and avoids AI-template repetition."
      );
    }

    if (pattern && pattern === run.pattern) {
      run.count += 1;
      if (run.count === 2) {
        addFinding(
          findings,
          "WARN",
          `${slides[run.start]?.id || `slide_${run.start + 1}`}..${label}`,
          `Consecutive slides reuse layout_pattern=${pattern}`,
          "Change the later slide's dominant layout or document a clear reason in anti_template_role."
        );
      } else if (run.count >= 3) {
        addFinding(
          findings,
          "FAIL",
          `${slides[run.start]?.id || `slide_${run.start + 1}`}..${label}`,
          `Three or more consecutive slides reuse layout_pattern=${pattern}`,
          "Rework the sequence with a different dominant information structure."
        );
      }
    } else {
      run.pattern = pattern;
      run.count = pattern ? 1 : 0;
      run.start = index;
    }
  });
}

function checkDesignDna(plan, slides, findings, args) {
  const dna = plan.design_dna;
  const firstSlide = slides[0];
  if (!dna || typeof dna !== "object" || Array.isArray(dna)) {
    addFinding(findings, "FAIL", "design_dna", "Missing top-level design_dna", "Extract slide 1 design DNA before building the rest of the deck.");
    return;
  }
  if (!args.preflight && dna.status !== "reviewed") {
    addFinding(findings, "FAIL", "design_dna.status", `Expected reviewed, found ${dna.status || "blank"}`, "Generate/review slide 1 and run scripts/extract_design_dna.js before final delivery.");
  }
  if (!args.preflight && !dna.extracted_from_image) {
    addFinding(findings, "FAIL", "design_dna.extracted_from_image", "Missing cover image evidence", "Record the reviewed cover image path in design_dna.");
  }
  if (!args.preflight && (!dna.review_notes || dna.review_notes.trim().length < 40)) {
    addFinding(findings, "FAIL", "design_dna.review_notes", "Missing concrete slide 1 review notes", "Record cover review notes before generating the rest of the deck.");
  }
  DESIGN_DNA_KEYS.forEach((key) => {
    const value = dna[key];
    const missingArray = Array.isArray(value) && value.length === 0;
    if (value === undefined || value === null || value === "" || missingArray) {
      addFinding(findings, "FAIL", "design_dna", `Missing design_dna.${key}`, "Record the slide 1 visual system in the plan.");
    }
  });
  if (firstSlide && dna.reference_slide_id !== firstSlide.id) {
    addFinding(
      findings,
      "FAIL",
      "design_dna.reference_slide_id",
      `Expected ${firstSlide.id}, found ${dna.reference_slide_id || "blank"}`,
      "Use slide 1 as the design anchor."
    );
  }
}

function checkPlan(plan, args) {
  const findings = [];
  const slides = Array.isArray(plan.slides) ? plan.slides : [];
  const expected = args.expectedCount || plan.expected_count || slides.length;
  const firstSlide = slides[0];

  checkDesignDna(plan, slides, findings, args);

  if (slides.length !== expected) {
    addFinding(findings, "FAIL", "slide count", `Expected ${expected}, found ${slides.length}`, "Align slide_plan.json with the actual intended deck count.");
  }
  if (plan.image2_required !== true) {
    addFinding(findings, "FAIL", "image2_required", "Top-level image2_required is not true", "Set image2_required=true.");
  }
  if (plan.serious_illustration_required !== true) {
    addFinding(findings, "FAIL", "serious_illustration_required", "Top-level serious_illustration_required is not true", "Require serious illustrations in the plan.");
  }
  if (plan.quality_gate_required !== true) {
    addFinding(findings, "FAIL", "quality_gate_required", "Top-level quality_gate_required is not true", "Set quality_gate_required=true.");
  }
  if (plan.fact_check_required && (!Array.isArray(plan.sources) || plan.sources.length === 0)) {
    addFinding(findings, "FAIL", "sources", "Fact-check is required but no sources are listed", "Add official/user-provided sources before delivery.");
  }
  const sourceLabels = new Set((plan.sources || []).map((source) => source.label).filter(Boolean));
  (plan.sources || []).forEach((source) => {
    if (!source.accessed_at) {
      addFinding(findings, "FAIL", `source:${source.label || "unknown"}`, "Missing accessed_at", "Record the access/check date for every source.");
    }
    if (!source.url_or_path) {
      addFinding(findings, "FAIL", `source:${source.label || "unknown"}`, "Missing url_or_path", "Record the source URL or local path.");
    }
  });
  if (plan.fact_check_required && (!Array.isArray(plan.research_tasks) || plan.research_tasks.length === 0)) {
    addFinding(findings, "FAIL", "research_tasks", "Fact-check is required but no research tasks are listed", "List the official sources that must be checked.");
  }
  const factCount = slides.reduce((sum, slide) => sum + (Array.isArray(slide.facts) ? slide.facts.length : 0), 0);
  if (plan.fact_check_required && factCount === 0) {
    addFinding(findings, "FAIL", "facts", "Fact-check is required but no slide facts are listed", "Attach each factual claim to a source_label and slide_id.");
  }
  if (!args.preflight && !args.visualReviewed) {
    addFinding(findings, "FAIL", "visual review", "Quality scores are not accepted without --visual-reviewed", "Complete visual review, then rerun with --visual-reviewed.");
  }

  checkLayoutSafety(plan, slides, findings);

  slides.forEach((slide, index) => {
    const label = slide.id || `slide_${index + 1}`;
    if (index === 0 && slide.layout_pattern !== "cover-hero") {
      addFinding(findings, "FAIL", label, "Slide 1 is not cover-hero", "Make slide 1 the design anchor with a cover-hero layout.");
    }
    if (index === 0 && slide.design_reference !== "self" && slide.design_reference !== slide.id) {
      addFinding(findings, "FAIL", label, "Slide 1 design_reference is not self", "Set design_reference to self or the slide id.");
    }
    if (index > 0 && firstSlide && slide.design_reference !== firstSlide.id) {
      addFinding(
        findings,
        "FAIL",
        label,
        `design_reference should be ${firstSlide.id}, found ${slide.design_reference || "blank"}`,
        "Make every later slide explicitly inherit slide 1 design DNA."
      );
    }
    if (!slide.main_message || slide.main_message.trim().length === 0) {
      addFinding(findings, "FAIL", label, "Missing main_message", "Add one clear message for this slide.");
    }
    if (!slide.layout_pattern) {
      addFinding(findings, "FAIL", label, "Missing layout_pattern", "Choose a layout pattern from references/powerpoint-quality.md.");
    }
    if (slide.image2_required !== true) {
      addFinding(findings, "FAIL", label, "image2_required is not true", "Require image2/gpt-image-2 for this slide.");
    }
    if (slide.serious_illustration_required !== true) {
      addFinding(findings, "FAIL", label, "serious_illustration_required is not true", "Require a serious illustration for this slide.");
    }
    if (!slide.illustration_role) {
      addFinding(findings, "FAIL", label, "Missing illustration_role", "Specify the serious illustration role.");
    }
    const area = parseAreaTarget(slide.illustration_area_target);
    const minArea = index === 0 ? 50 : 30;
    if (area === null || area < minArea) {
      addFinding(findings, "FAIL", label, `illustration_area_target is missing or below ${minArea}%`, "Reserve substantial slide area for the serious illustration.");
    }
    const minScore = index === 0 ? 9 : 8;
    const scoreIssues = slideScoreIssues(slide, minScore);
    if (scoreIssues.length > 0) {
      addFinding(
        findings,
        "FAIL",
        label,
        `Quality score below ${minScore} or missing: ${scoreIssues.join(", ")}`,
        "Revise the prompt/PPTX layout and rescore before delivery."
      );
    }
    const duplicates = duplicateItems(slide.required_text);
    if (duplicates.length > 0) {
      addFinding(findings, "WARN", label, `Duplicate required_text: ${duplicates.join(", ")}`, "Remove repeated text before generating prompts.");
    }
    const textCount = Array.isArray(slide.required_text) ? slide.required_text.length : 0;
    if (textCount > 6) {
      addFinding(findings, "WARN", label, `${textCount} required text items`, "Consider splitting the slide or moving detail to notes/source slide.");
    }
    (slide.facts || []).forEach((fact) => {
      if (!fact.claim || !fact.source_label) {
        addFinding(findings, "FAIL", label, "Fact is missing claim or source_label", "Use { claim, source_label, checked_at } for every factual claim.");
      } else if (!sourceLabels.has(fact.source_label)) {
        addFinding(findings, "FAIL", label, `Unknown source_label: ${fact.source_label}`, "Add the source to top-level sources.");
      }
      if (!fact.checked_at) {
        addFinding(findings, "FAIL", label, `Fact missing checked_at: ${fact.claim || "unknown"}`, "Record when the claim was checked.");
      }
    });
  });

  return findings;
}

function checkPptxImagePlacement(plan, args, findings) {
  if (!args.pptx || args.preflight) return null;
  const inspection = inspectPptxImages(args.pptx);
  const slides = Array.isArray(plan.slides) ? plan.slides : [];
  if (!inspection) return null;
  if (inspection.error) {
    addFinding(findings, "FAIL", "PPTX image inspection", inspection.error, "Install/use unzip so PPTX media placement can be verified.");
    return inspection;
  }
  if (plan.image2_required && inspection.media_count < slides.length) {
    addFinding(findings, "FAIL", "PPTX media", `${inspection.media_count} media images for ${slides.length} slides`, "Embed one serious illustration asset per slide in the PPTX.");
  }
  slides.forEach((slide, index) => {
    const inspected = inspection.slides[index];
    if (!inspected) return;
    const minArea = index === 0 ? 0.5 : 0.3;
    if (inspected.picture_count === 0) {
      addFinding(findings, "FAIL", slide.id || `slide_${index + 1}`, "No picture found in PPTX slide XML", "Place the image2/gpt-image illustration on this slide.");
    } else if (inspected.largest_picture_area < minArea) {
      addFinding(
        findings,
        "FAIL",
        slide.id || `slide_${index + 1}`,
        `Largest PPTX picture covers ${(inspected.largest_picture_area * 100).toFixed(1)}%, required ${(minArea * 100).toFixed(0)}%`,
        "Increase the serious illustration area in PPTX."
      );
    }
  });
  return inspection;
}

function buildReport(plan, args) {
  const findings = checkPlan(plan, args);
  const slides = Array.isArray(plan.slides) ? plan.slides : [];
  const pngs = listPngs(args.images);
  const pptxCount = pptxSlideCount(args.pptx);
  const expected = args.expectedCount || plan.expected_count || slides.length;
  const promptFileExists = hasPromptFile(args.plan);
  const pptxImageInspection = checkPptxImagePlacement(plan, args, findings);

  if (args.pptx && !args.preflight) {
    if (pptxCount === null) addFinding(findings, "FAIL", "PPTX", "Missing or invalid PPTX file", "Build a valid PPTX.");
    else if (pptxCount !== expected) addFinding(findings, "FAIL", "PPTX slide count", `Expected ${expected}, found ${pptxCount}`, "Regenerate the PPTX or update the plan.");
  }

  if (args.preflight) {
    // Preflight checks validate the plan only; image/PPTX artifacts may not exist yet.
  } else if (!args.images && plan.image2_required === true) {
    addFinding(findings, "FAIL", "image assets", "No --images directory provided", "Run quality gate with --images pointing to the image2/gpt-image-2 assets.");
  } else if (args.images) {
    if (pngs.length === 0) addFinding(findings, "FAIL", "image assets", "No PNG images found", "Generate image2/gpt-image-2 illustration assets.");
    else if (pngs.length < slides.length) {
      addFinding(findings, "FAIL", "image assets", `${pngs.length} PNGs for ${slides.length} slides`, "Generate one serious illustration asset per slide, or document exact reuse.");
    }
  }

  if (!args.preflight && !promptFileExists) {
    addFinding(findings, "FAIL", "image prompts", "No image_prompts.md/prompts.md/image2_prompts.md found next to slide_plan.json", "Save image2/gpt-image-2 prompts so the deck can be reproduced.");
  }

  const failCount = findings.filter((f) => f.severity === "FAIL").length;
  const warnCount = findings.filter((f) => f.severity === "WARN").length;
  const verdict = failCount > 0 ? "修正必須" : warnCount > 0 ? "要確認" : "提出候補";

  const lines = [];
  lines.push(`# Quality Gate: ${plan.title || "Slide Deck"}`);
  lines.push("");
  lines.push(`- Generated at: ${new Date().toISOString()}`);
  lines.push(`- Verdict: **${verdict}**`);
  lines.push(`- Slides in plan: ${slides.length}`);
  lines.push(`- Expected count: ${expected}`);
  lines.push(`- PPTX slide count: ${pptxCount === null ? "n/a" : pptxCount}`);
  lines.push(`- PNG assets: ${pngs.length}`);
  lines.push(`- Prompt file present: ${promptFileExists ? "yes" : "no"}`);
  lines.push(`- Visual review: ${args.visualReviewed ? "complete" : "missing"}`);
  if (plan.design_dna && plan.design_dna.reference_slide_id) lines.push(`- Design anchor: ${plan.design_dna.reference_slide_id}`);
  if (pptxImageInspection && !pptxImageInspection.error) {
    lines.push(`- PPTX media images: ${pptxImageInspection.media_count}`);
  }
  lines.push("");
  lines.push("## Findings");
  lines.push("");
  if (findings.length === 0) {
    lines.push("No blocking findings.");
  } else {
    lines.push("| Severity | Item | Detail | Fix |");
    lines.push("|---|---|---|---|");
    findings.forEach((finding) => {
      lines.push(`| ${finding.severity} | ${finding.item} | ${finding.detail} | ${finding.fix || ""} |`);
    });
  }
  lines.push("");
  lines.push("## Slide Scores");
  lines.push("");
  lines.push("| Slide | Reference | Layout | Illustration role | Area | Message | Clarity | Illustration | Consistency | Text | Facts | Rework |");
  lines.push("|---|---|---|---|---|---|---:|---:|---:|---:|---:|---|");
  slides.forEach((slide) => {
    const s = slide.quality_scores || {};
    const rework = (slide.rework_notes || []).join("; ");
    lines.push(
      `| ${slide.id || ""} | ${slide.design_reference || ""} | ${slide.layout_pattern || ""} | ${slide.illustration_role || ""} | ${slide.illustration_area_target || ""} | ${(slide.main_message || slide.message || "").replace(/\|/g, "/")} | ${s.message_clarity ?? ""} | ${s.illustration_strength ?? ""} | ${s.visual_consistency ?? ""} | ${s.text_discipline ?? ""} | ${s.fact_readiness ?? ""} | ${rework.replace(/\|/g, "/")} |`
    );
  });
  lines.push("");
  lines.push("## Required Rework Rule");
  lines.push("");
  lines.push("If slide 1 has any score below 9, or any later slide has a score below 8, revise that slide before delivery. Do not average scores across dimensions.");
  lines.push("");
  lines.push("## Image Assets");
  lines.push("");
  if (pngs.length === 0) lines.push("No PNG assets found.");
  else pngs.forEach((file, index) => lines.push(`- ${index + 1}. ${path.basename(file)}`));

  return lines.join("\n") + "\n";
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const plan = readJson(args.plan);
  fs.mkdirSync(path.dirname(args.out), { recursive: true });
  fs.writeFileSync(args.out, buildReport(plan, args));
  console.log(`Quality gate written: ${args.out}`);
}

main();
