# QA Rubric

Use this reference for preflight, post-generation, and release checks.

## Preflight QA

Before generation or PPTX build:
- Route decision is explicit: `image-full-bleed`, `editable-pptx`, or `hybrid`
- Expected slide count is known or justified
- Audience and purpose are explicit
- Fact-check requirement is known
- Source policy is known
- Brand/logo usage is either avoided or authorized
- For image generation, common style block exists
- For gpt-image-2, each prompt has required visible text, composition, constraints, and QA focus

## Machine Checks

For PNG decks:
- File count equals expected count
- File names sort in slide order
- No numeric gaps
- All PNGs have the same pixel size or intentional ratio
- No extremely small files
- PPTX exists and has a ZIP/PPTX header

For editable PPTX decks:
- PPTX exists and is a ZIP archive
- `ppt/slides/slideN.xml` count matches expected count
- XML does not contain `undefined`, `null`, `[object Object]`, `TODO`, or `NaN`
- If available, Quick Look or LibreOffice can render a preview

## Visual QA

Review at least:
- Cover slide
- A text-heavy slide
- A chart/table/diagram slide
- A slide with footer or bottom banner
- Final/source slide

Check:
- Japanese text readability
- No tofu boxes or garbled text
- No cropped titles, footers, or banners
- Slide order is correct
- Style is consistent
- Diagrams make logical sense
- Generated characters, icons, hands, and objects are not visibly broken

## Content QA

For factual decks:
- Every current fact has a source
- Source date or access date is recorded
- Figures match source units and dates
- No invented awards, clients, metrics, or claims
- Non-official status is disclosed when explaining third-party companies

For external decks:
- No confidential information
- No unsupported superlatives
- No unauthorized logo/photo use
- Citations or source slide are present
- Final reviewer can identify what remains unverified

## Release Verdict

Use these labels:
- `提出候補`: machine checks pass, visual review complete, facts sourced
- `目視QA待ち`: machine checks pass but human/agent visual review is incomplete
- `要確認`: warnings exist but deck may be usable after review
- `修正必須`: missing files, broken PPTX, wrong slide count, severe text/brand/fact issue
