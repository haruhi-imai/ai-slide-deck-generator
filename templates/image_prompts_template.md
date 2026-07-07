# <プレゼンタイトル> スライドN枚 — 画像生成プロンプト集

出力先: `<output_dir>/images/`
解像度: 1536x1024または16:9相当、品質: high、PNG
完了したら全N枚のファイル名とサイズを一覧で報告。

## 全スライド共通スタイル（必ず全プロンプトの冒頭に付与）

```
<ここに配色・本格イラストの作風・トーンなど、全スライドで固定したい要素をまとめる。
例:
Premium serious business illustration style for a Japanese presentation deck.
Color palette: <メインカラー>, <サブカラー>, <アクセントカラー>, ink black, white.
Detailed scene depth, consistent lighting, high-quality editorial composition.
No official logos, no fake text, no small unreadable labels.
Important Japanese text, numbers, URLs, and citations will be added later as editable PPTX text.>
```

## デザインDNA（slide_01作成後に必ず記入）

```
Art style:
Lighting:
Texture:
Color palette:
Title/text placement:
Illustration placement:
Card/chart style:
Footer/header system:
Recurring motif:
Whitespace:
```

## セクション扉共通レイアウト（該当スライドに追加で付与）

```
Section divider slide layout: a very large circled number badge on the left,
a huge bold title in the center, generous white space, mascots small at the
bottom-right. Minimal text.
```

---

## slide_01_cover.png

```
[共通スタイル]

Purpose:
Audience:
Slide title:
Core message:
Layout pattern: cover-hero
Design reference: self
Illustration area target: >=50%
Required visible text: なし、または最小限
Reference slide inheritance:
- Establish the master visual system for the whole deck.
Visual composition:
- <表紙の具体的な構図>
Serious illustration direction:
- <スライド面積の50%以上を占める本格イラスト。人物/業務シーン/抽象メタファー/高品質背景など>
Constraints:
- No official logos unless rights are confirmed.
- No dense text. Verified text will be added in PPTX.
QA focus:
- message_clarity >= 9
- illustration_strength >= 9
- visual_consistency >= 9
- text_discipline >= 9
- fact_readiness >= 9
Output: high-quality PNG.
```

## slide_02_xxxxx.png

```
[共通スタイル]
[デザインDNA]

Purpose:
Audience:
Slide title:
Core message:
Layout pattern: <three-takeaways / metric-proof / process-flow / comparison / portfolio-chart / map-network / talk-track / source-note>
Design reference: slide_01_cover
Illustration area target: >=30%
Required visible text: なし、または最小限
Reference slide inheritance:
- Use slide_01 as the design reference; preserve art style, lighting, texture, palette, spacing, motif, and footer/header placement.
Visual composition:
- <このスライドの具体的な構図>
Serious illustration direction:
- <小さいアイコンや線図ではなく、本格イラストとして何を描くか>
Constraints:
- Keep illustration mostly text-free.
- Verified text, numbers, and citations will be added in PPTX.
QA focus:
- message_clarity >= 8
- illustration_strength >= 8
- visual_consistency >= 8
- text_discipline >= 8
- fact_readiness >= 8
Output: high-quality PNG.
```

<!--
  以降、スライド1枚につき1見出し+1コードブロックで追加していく。
  ファイル名は slide_NN_短い英語名.png の形式に統一し、
  build_pptx.js のデフォルトglob("*.png")でアルファベット順=表示順になるようにする。
-->
