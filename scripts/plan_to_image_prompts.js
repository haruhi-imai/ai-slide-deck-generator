#!/usr/bin/env node
/**
 * Build an image prompt markdown file from slide_plan.json.
 *
 * This does not call the image API. It creates the reproducible prompt artifact
 * consumed by scripts/generate_images.js.
 */

const fs = require("fs");
const path = require("path");
const {
  loadCompanyStyleFromPlan,
  companyStylePromptText,
} = require("./company_style");

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    const key = argv[i];
    if (key === "--plan") args.plan = argv[++i];
    else if (key === "--out") args.out = argv[++i];
    else if (key === "--output-dir") args.outputDir = argv[++i];
    else if (key === "--size") args.size = argv[++i];
  }
  if (!args.plan || !args.out) {
    console.error("Usage: node scripts/plan_to_image_prompts.js --plan slide_plan.json --out image_prompts.md [--output-dir images] [--size 1536x1024]");
    process.exit(1);
  }
  args.outputDir = args.outputDir || "images";
  args.size = args.size || "1536x1024";
  return args;
}

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

function asList(items) {
  return (items || []).filter(Boolean).map((item) => `- ${item}`).join("\n");
}

function designDnaText(dna) {
  if (!dna) return "Design DNA: not yet reviewed. Generate slide 1 first, review it, then update design_dna.";
  return [
    `Design DNA status: ${dna.status || "planned"}`,
    `Reference slide: ${dna.reference_slide_id || "slide_01_cover"}`,
    `Palette: ${(dna.palette || []).join(", ")}`,
    `Typography: ${dna.typography || ""}`,
    `Composition: ${dna.composition || ""}`,
    `Illustration style: ${dna.illustration_style || ""}`,
    `Motifs: ${(dna.motifs || []).join(", ")}`,
    `Spacing: ${dna.spacing || ""}`,
    dna.review_notes ? `Review notes: ${dna.review_notes}` : "",
  ].filter(Boolean).join("\n");
}

function commonStyle(plan, companyStyle) {
  const dna = plan.design_dna || {};
  return [
    "Premium serious business illustration style for a Japanese presentation deck.",
    `Deck title: ${plan.title}`,
    `Audience: ${plan.audience}`,
    `Purpose: ${plan.purpose}`,
    `Color palette: ${(dna.palette || ["deep neutral base", "clean white surface", "strong accent"]).join(", ")}.`,
    `Illustration style: ${dna.illustration_style || "detailed editorial business scene with consistent lighting, depth, and polished composition"}.`,
    companyStyle ? companyStylePromptText(companyStyle) : "",
    "No official logos, no fake brand marks, no small unreadable labels.",
    "Keep generated artwork mostly text-free. Verified Japanese text, numbers, URLs, and citations will be added later as editable PPTX text.",
    "Text/background readability: Make every text area clearly readable at presentation size. Use dark text (#000000 or deep gray) on white or light backgrounds. Use white text only on solid black or very dark backgrounds. Never place small text directly on busy photos, detailed illustrations, gradients, or bright accent colors. Reserve calm low-detail negative space for editable PPTX text before generating the artwork. Keep title, subtitle, labels, and footers separated from the main illustration so they do not compete visually. Do not cover the focal illustration with large opaque text panels; if readability would require hiding the best part of the image, redesign the composition instead.",
    "Typography & Text Quality Rules: The slide must look like a professionally designed PowerPoint presentation, not an AI-generated image. Text readability is the highest priority. All text must be perfectly readable and sharp. Use professional business presentation fonts and clean Japanese/English sans-serif typography similar to Noto Sans JP, Helvetica, Arial, or premium corporate sans-serif fonts. Japanese text must be natural, correctly rendered, and suitable for corporate presentations. Avoid distorted characters, fake letters, broken text, meaningless symbols, invented kanji, and unreadable AI-generated text. Maintain correct kerning, character spacing, line spacing, and alignment. Keep a consistent font hierarchy across title, subtitle, body text, labels, captions, and data annotations. Use appropriate font sizes for presentation viewing; avoid thin fonts and excessive text density. Keep all text within safe margins. Use clear hierarchy: 1. main message, 2. supporting explanation, 3. data labels and annotations. One slide should communicate one clear message. Avoid long paragraphs; use short phrases, structured bullets, diagrams, charts, and frameworks. Use maximum 3-5 bullet points per section. Text should appear as editable presentation text, not embedded AI-generated artwork whenever accuracy matters. If text quality conflicts with visual design, always prioritize text readability. Final quality check: every character readable, every word correctly spelled, hierarchy clear, corporate PowerPoint quality, executive audience can understand it immediately.",
  ].filter(Boolean).join("\n");
}

function slidePrompt(plan, slide, index, args, companyStyle) {
  const title = slide.title || slide.id || `slide_${index + 1}`;
  const reference = index === 0
    ? "- Establish the master visual system for the whole deck."
    : `- Use ${slide.design_reference || plan.design_dna?.reference_slide_id || "slide_01_cover"} as the design reference; preserve art style, lighting, texture, palette, spacing, motif, and footer/header placement.`;
  const facts = (slide.facts || []).map((fact) => `${fact.claim} (${fact.source_label})`);
  return [
    `## ${slide.id || `slide_${String(index + 1).padStart(2, "0")}`}.png`,
    "",
    "```text",
    "[Common style]",
    commonStyle(plan, companyStyle),
    "",
    "[Design DNA]",
    designDnaText(plan.design_dna),
    "",
    `Purpose: ${plan.purpose}`,
    `Audience: ${plan.audience}`,
    `Slide title: ${title}`,
    `Core message: ${slide.main_message || slide.message || ""}`,
    `Layout pattern: ${slide.layout_pattern || ""}`,
    `Design reference: ${slide.design_reference || ""}`,
    `Illustration area target: ${slide.illustration_area_target || ""}`,
    "Required visible text:",
    asList(slide.required_text || ["なし"]),
    "Reference slide inheritance:",
    reference,
    "Visual composition:",
    `- Build a ${slide.layout_pattern || "business"} composition that leaves a clean editable PPTX text area as intentional negative space, not as a panel covering the illustration.`,
    `- Serious illustration role: ${slide.illustration_role || "integrated-business-scene"}.`,
    "- Do not default to a left text column with three stacked rows and one large right-side illustration; use it only when the plan explicitly requires it.",
    "- Keep hero objects, people, light centers, maps, and process paths unobstructed by text cards or black boxes.",
    "Serious illustration direction:",
    `- Depict a detailed, polished scene that directly supports: ${slide.main_message || slide.message || ""}`,
    "- Avoid generic icons, simple node diagrams, decorative gradients, and PPTX-shape-like visuals.",
    facts.length ? "Verified facts to support with editable PPTX text later:" : "Verified facts to support with editable PPTX text later: none yet.",
    facts.length ? asList(facts) : "",
    "Constraints:",
    "- No dense Japanese text in the generated image.",
    "- No invented numbers, logos, source URLs, or brand assets.",
    "- Important text, figures, and citations will be overlaid in PPTX, but only in reserved text zones that do not hide the focal illustration.",
    "- Text/background readability is mandatory: dark text on light panels, white text only on very dark panels, no small text directly over images, gradients, or bright accent colors, and no large panels covering the main visual.",
    "- Typography quality is mandatory: clean Japanese/English sans-serif type, sharp readable characters, consistent hierarchy, no distorted/fake text, no invented kanji, and editable PPTX text for exact content.",
    companyStyle?.design_system?.avoid?.length ? "Negative instructions from company style:" : "",
    companyStyle?.design_system?.avoid?.length ? asList(companyStyle.design_system.avoid) : "",
    "QA focus:",
    `- message_clarity >= ${index === 0 ? 9 : 8}`,
    `- illustration_strength >= ${index === 0 ? 9 : 8}`,
    `- visual_consistency >= ${index === 0 ? 9 : 8}`,
    `- text_discipline >= ${index === 0 ? 9 : 8}`,
    `- fact_readiness >= ${index === 0 ? 9 : 8}`,
    `Output: ${args.size} PNG, high quality. Save as ${path.join(args.outputDir, `${slide.id}.png`)}.`,
    "```",
    "",
  ].filter((line) => line !== "").join("\n");
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const plan = readJson(args.plan);
  const companyStyle = loadCompanyStyleFromPlan(plan);
  if (!Array.isArray(plan.slides) || plan.slides.length === 0) {
    throw new Error("slide_plan.json must include slides");
  }
  const lines = [
    `# ${plan.title} image2/gpt-image prompt set`,
    "",
    `Output directory: ${args.outputDir}`,
    `Size: ${args.size}`,
    "Quality: high",
    "",
    "Generate slide_01 first. Review it and update design_dna before generating the remaining slides.",
    companyStyle ? `Company style reference: ${companyStyle.company} / ${companyStyle.style_name} (${companyStyle.source || "embedded"})` : "",
    "",
  ].filter((line) => line !== "");
  plan.slides.forEach((slide, index) => lines.push(slidePrompt(plan, slide, index, args, companyStyle)));
  fs.mkdirSync(path.dirname(args.out), { recursive: true });
  fs.writeFileSync(args.out, lines.join("\n"));
  console.log(`Wrote ${args.out}`);
}

main();
