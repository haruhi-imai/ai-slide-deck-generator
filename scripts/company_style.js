const fs = require("fs");
const path = require("path");

const STYLE_DIR = path.join(__dirname, "..", "references", "company-styles");

function normalize(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

function listCompanyStyles() {
  if (!fs.existsSync(STYLE_DIR)) return [];
  return fs
    .readdirSync(STYLE_DIR)
    .filter((file) => file.endsWith(".json"))
    .map((file) => {
      const fullPath = path.join(STYLE_DIR, file);
      const style = readJson(fullPath);
      return {
        ...style,
        slug: path.basename(file, ".json"),
        source: path.relative(path.join(__dirname, ".."), fullPath),
      };
    });
}

function styleAliases(style) {
  return [
    style.company,
    style.style_name,
    ...(style.aliases || []),
  ].filter(Boolean);
}

function detectCompanyStyle(brief) {
  const text = normalize(brief);
  return listCompanyStyles().find((style) =>
    styleAliases(style).some((alias) => {
      const key = normalize(alias);
      return key && text.includes(key);
    })
  ) || null;
}

function loadCompanyStyleFromPlan(plan) {
  const companyStyle = plan.company_style;
  if (!companyStyle) return null;
  if (companyStyle.design_system && companyStyle.image_generation_prompt) return companyStyle;
  if (companyStyle.source) {
    const fullPath = path.join(__dirname, "..", companyStyle.source);
    if (fs.existsSync(fullPath)) {
      const style = readJson(fullPath);
      return {
        ...style,
        slug: companyStyle.slug || path.basename(fullPath, ".json"),
        source: companyStyle.source,
      };
    }
  }
  if (companyStyle.slug) {
    const fullPath = path.join(STYLE_DIR, `${companyStyle.slug}.json`);
    if (fs.existsSync(fullPath)) {
      const style = readJson(fullPath);
      return {
        ...style,
        slug: companyStyle.slug,
        source: path.relative(path.join(__dirname, ".."), fullPath),
      };
    }
  }
  return companyStyle;
}

function companyStyleForPlan(style) {
  if (!style) return null;
  return {
    slug: style.slug,
    company: style.company,
    aliases: style.aliases || [],
    style_name: style.style_name,
    category: style.category,
    source: style.source,
    usage_note: style.usage_note || "",
    reference_examples: style.reference_examples || {},
    design_system: style.design_system || {},
    company_understanding: style.company_understanding || {},
    brand_dna: style.brand_dna || {},
    visual_identity: style.visual_identity || {},
    slide_architecture: style.slide_architecture || {},
    visual_language: style.visual_language || {},
    image_direction: style.image_direction || {},
    chart_and_data_style: style.chart_and_data_style || {},
    storytelling_pattern: style.storytelling_pattern || {},
    forbidden_patterns: style.forbidden_patterns || {},
    slide_types: style.slide_types || {},
    source_policy: style.source_policy || {},
    image_generation_prompt: style.image_generation_prompt || style.image2_prompt || "",
    image2_prompt: style.image2_prompt || "",
  };
}

function styleColorSystem(style) {
  const legacy = style?.design_system?.colors || {};
  const modern = style?.visual_identity?.color_system || {};
  const base = modern.base_colors || {};
  return {
    primary: modern.primary?.hex || legacy.primary || "",
    background: base.white || legacy.background || "",
    text: base.black || legacy.text || "",
    secondary: [
      base.light_gray,
      base.dark_gray,
      ...(legacy.secondary || []),
    ].filter(Boolean),
    color_ratio: modern.color_ratio || null,
    rule: modern.rule || "",
  };
}

function styleTypography(style) {
  const legacy = style?.design_system?.typography || {};
  const modern = style?.visual_identity?.typography || {};
  return {
    headline: [
      modern.headline?.size,
      modern.headline?.weight,
      ...(modern.headline?.character || []),
      legacy.headline,
    ].filter(Boolean).join(" "),
    body: [
      modern.body?.density,
      modern.body?.rule,
      legacy.body,
    ].filter(Boolean).join("; "),
    hierarchy: legacy.hierarchy || modern.style || "",
  };
}

function styleLayout(style) {
  const legacy = style?.design_system?.layout || {};
  const architecture = style?.slide_architecture || {};
  return {
    style: legacy.style || "executive consulting presentation",
    grid: legacy.grid || "structured framework grid",
    title_position: legacy.title_position || "top-left",
    whitespace: legacy.whitespace || (architecture.information_ratio?.visual_explanation ? "high" : ""),
    density: legacy.density || "medium-low",
    fundamental_rule: architecture.fundamental_rule || "",
  };
}

function styleConcepts(style) {
  return [
    ...(style?.design_system?.concept || []),
    ...(style?.brand_dna?.emotional_direction || []),
    ...(style?.brand_dna?.unique_characteristics || []),
  ].filter(Boolean);
}

function styleVisualElements(style) {
  return [
    ...(style?.design_system?.visual_elements || []),
    ...(style?.visual_language?.preferred_elements || []),
    ...(style?.chart_and_data_style?.preferred || []),
  ].filter(Boolean);
}

function styleImageStyle(style) {
  const photo = style?.image_direction?.photo_style || {};
  return [
    ...(style?.design_system?.image_style || []),
    ...(style?.image_direction?.preferred_topics || []),
    photo.tone,
    photo.color,
    photo.composition,
    photo.subjects,
  ].filter(Boolean);
}

function styleAvoid(style) {
  return [
    ...(style?.design_system?.avoid || []),
    ...(style?.image_direction?.avoid || []),
    ...(style?.forbidden_patterns?.avoid || []),
  ].filter(Boolean);
}

function stylePalette(style) {
  const colors = styleColorSystem(style);
  return [...new Set([
    colors.background,
    colors.text,
    colors.primary,
    ...(colors.secondary || []),
  ].filter(Boolean))];
}

function mergeStyleIntoDesignDna(dna, style) {
  if (!style) return dna;
  const colors = styleColorSystem(style);
  const layout = styleLayout(style);
  const typography = styleTypography(style);
  return {
    ...dna,
    palette: stylePalette(style),
    typography: [
      typography.headline,
      typography.body,
      typography.hierarchy,
    ].filter(Boolean).join("; "),
    composition: [
      layout.style,
      layout.grid,
      layout.title_position ? `title position: ${layout.title_position}` : "",
      layout.whitespace ? `whitespace: ${layout.whitespace}` : "",
      layout.density ? `density: ${layout.density}` : "",
    ].filter(Boolean).join("; "),
    illustration_style: [
      ...styleImageStyle(style),
      ...styleConcepts(style),
    ].join("; "),
    motifs: [
      ...styleVisualElements(style),
      ...styleConcepts(style),
    ].filter(Boolean),
    spacing: layout.whitespace ? `${layout.whitespace} whitespace with consistent consulting-grid margins` : dna.spacing,
    review_notes: [
      `Use ${style.style_name || style.company} from ${style.source || "company style data"} as a non-official style reference.`,
      style.usage_note || "",
      colors.rule ? `Color rule: ${colors.rule}` : "",
      style.visual_identity?.contrast_rule ? `Contrast rule: ${style.visual_identity.contrast_rule}` : "",
    ].filter(Boolean).join(" ").trim(),
  };
}

function companyStylePromptText(style) {
  if (!style) return "";
  const colors = styleColorSystem(style);
  const layout = styleLayout(style);
  const typography = styleTypography(style);
  const colorRatio = colors.color_ratio
    ? Object.entries(colors.color_ratio).map(([key, value]) => `${key}=${value}`).join(", ")
    : "";
  const commonLayouts = (style.slide_architecture?.common_layouts || [])
    .map((item) => `${item.name}: ${item.structure}`)
    .join("; ");
  const layoutVariation = style.slide_architecture?.layout_variation_rules;
  const emphasis = style.slide_architecture?.emphasis_rules;
  const simpleBeauty = style.slide_architecture?.simple_beauty_rules;
  const referenceExamples = style.reference_examples || {};
  const officialPages = (referenceExamples.official_pages || [])
    .map((item) => `${item.name || "official reference"}: ${item.url || ""}. Usage: ${item.usage || ""}. Patterns: ${(item.patterns || []).join("; ")}`)
    .join("\n");
  return [
    `Company style: ${style.company || ""} / ${style.style_name || ""}`,
    style.usage_note ? `Usage note: ${style.usage_note}` : "",
    style.company_understanding?.official_site_lens ? `Company understanding: ${style.company_understanding.official_site_lens}` : "",
    style.company_understanding?.story_model ? `Story model: ${style.company_understanding.story_model.join(" → ")}` : "",
    style.company_understanding?.slide_implication ? `Slide implication: ${style.company_understanding.slide_implication}` : "",
    officialPages ? `Official reference examples:\n${officialPages}` : "",
    referenceExamples.translation_rule ? `Reference translation rule: ${referenceExamples.translation_rule}` : "",
    style.image_generation_prompt || style.image2_prompt ? `Base style prompt: ${style.image_generation_prompt || style.image2_prompt}` : "",
    `Concept: ${styleConcepts(style).join(", ")}`,
    `Colors: primary ${colors.primary || ""}, background ${colors.background || ""}, text ${colors.text || ""}, secondary ${(colors.secondary || []).join(", ")}`,
    colorRatio ? `Color ratio: ${colorRatio}` : "",
    colors.rule ? `Color rule: ${colors.rule}` : "",
    style.visual_identity?.contrast_rule ? `Contrast rule: ${style.visual_identity.contrast_rule}` : "",
    `Layout: ${Object.entries(layout).map(([key, value]) => `${key}=${value}`).join(", ")}`,
    `Typography: headline=${typography.headline}, body=${typography.body}, hierarchy=${typography.hierarchy}`,
    commonLayouts ? `Preferred layouts: ${commonLayouts}` : "",
    layoutVariation?.rule ? `Layout variation rule: ${layoutVariation.rule}` : "",
    layoutVariation?.visual_text_separation?.rule ? `Visual/text separation rule: ${layoutVariation.visual_text_separation.rule}` : "",
    layoutVariation?.visual_text_separation?.forbidden ? `Do not hide illustrations with: ${layoutVariation.visual_text_separation.forbidden.join(", ")}` : "",
    layoutVariation?.visual_text_separation?.required_practices ? `Required visual/text practices: ${layoutVariation.visual_text_separation.required_practices.join(", ")}` : "",
    layoutVariation?.forbidden_repeated_layout?.description ? `Forbidden repeated layout: ${layoutVariation.forbidden_repeated_layout.description}` : "",
    layoutVariation?.forbidden_repeated_layout?.max_usage_per_8_to_10_slide_deck ? `Maximum repeated layout usage: ${layoutVariation.forbidden_repeated_layout.max_usage_per_8_to_10_slide_deck} time(s) per 8-10 slide deck; never use consecutively.` : "",
    layoutVariation?.forbidden_repeated_layout?.review_rule ? `Layout review rule: ${layoutVariation.forbidden_repeated_layout.review_rule}` : "",
    layoutVariation?.replacement_patterns ? `Replace repeated left-list/right-visual layouts with: ${layoutVariation.replacement_patterns.join(", ")}` : "",
    layoutVariation?.required_mix ? `Required layout mix: ${layoutVariation.required_mix.join(", ")}` : "",
    layoutVariation?.anti_ai_pattern ? `Avoid AI-like repetition: ${layoutVariation.anti_ai_pattern.join(", ")}` : "",
    emphasis?.rule ? `Emphasis rule: ${emphasis.rule}` : "",
    emphasis?.supporting_rule ? `Supporting elements rule: ${emphasis.supporting_rule}` : "",
    simpleBeauty?.rule ? `Simple beauty rule: ${simpleBeauty.rule}` : "",
    simpleBeauty?.cover_rule ? `Cover rule: ${simpleBeauty.cover_rule}` : "",
    `Visual elements: ${styleVisualElements(style).join(", ")}`,
    `Image style: ${styleImageStyle(style).join(", ")}`,
    style.chart_and_data_style?.chart_rules ? `Chart rules: ${Object.entries(style.chart_and_data_style.chart_rules).map(([key, value]) => `${key}=${value}`).join(", ")}` : "",
    style.storytelling_pattern?.presentation_flow ? `Story flow: ${style.storytelling_pattern.presentation_flow}` : "",
    `Avoid: ${styleAvoid(style).join(", ")}`,
    style.source_policy?.brand_assets ? `Brand boundary: ${style.source_policy.brand_assets}` : "",
  ].filter(Boolean).join("\n");
}

module.exports = {
  detectCompanyStyle,
  loadCompanyStyleFromPlan,
  companyStyleForPlan,
  mergeStyleIntoDesignDna,
  companyStylePromptText,
};
