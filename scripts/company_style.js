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
    design_system: style.design_system || {},
    slide_types: style.slide_types || {},
    source_policy: style.source_policy || {},
    image_generation_prompt: style.image_generation_prompt || "",
  };
}

function stylePalette(style) {
  const colors = style?.design_system?.colors || {};
  return [
    colors.background,
    colors.text,
    colors.primary,
    ...(colors.secondary || []),
  ].filter(Boolean);
}

function mergeStyleIntoDesignDna(dna, style) {
  if (!style) return dna;
  const ds = style.design_system || {};
  const layout = ds.layout || {};
  const typography = ds.typography || {};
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
      ...(ds.image_style || []),
      ...(ds.concept || []),
    ].join("; "),
    motifs: [
      ...(ds.visual_elements || []),
      ...(ds.concept || []),
    ].filter(Boolean),
    spacing: layout.whitespace ? `${layout.whitespace} whitespace with consistent consulting-grid margins` : dna.spacing,
    review_notes: `Use ${style.style_name || style.company} from ${style.source || "company style data"} as a non-official style reference. ${style.usage_note || ""}`.trim(),
  };
}

function companyStylePromptText(style) {
  if (!style) return "";
  const ds = style.design_system || {};
  const colors = ds.colors || {};
  return [
    `Company style: ${style.company || ""} / ${style.style_name || ""}`,
    style.usage_note ? `Usage note: ${style.usage_note}` : "",
    style.image_generation_prompt ? `Base style prompt: ${style.image_generation_prompt}` : "",
    `Concept: ${(ds.concept || []).join(", ")}`,
    `Colors: primary ${colors.primary || ""}, background ${colors.background || ""}, text ${colors.text || ""}, secondary ${(colors.secondary || []).join(", ")}`,
    ds.layout ? `Layout: ${Object.entries(ds.layout).map(([key, value]) => `${key}=${value}`).join(", ")}` : "",
    ds.typography ? `Typography: ${Object.entries(ds.typography).map(([key, value]) => `${key}=${value}`).join(", ")}` : "",
    `Visual elements: ${(ds.visual_elements || []).join(", ")}`,
    `Image style: ${(ds.image_style || []).join(", ")}`,
    `Avoid: ${(ds.avoid || []).join(", ")}`,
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
