# <プレゼンタイトル> スライドN枚 — 画像生成プロンプト集

出力先: `<output_dir>/png/`
解像度: 1536x1024（3:2、gpt-image-1系のデフォルト出力に合わせる）、品質: high、PNG
完了したら全N枚のファイル名とサイズを一覧で報告。

## デザイン方針（必ず最初に決める）

```
Audience: <例: 社外提案先の経営層 / 研修受講者 / 営業先担当者>
Tone: <例: 落ち着いた社外提案資料 / 研修向けで親しみやすい / 高級感重視>
Visual style: <例: 日本企業の提案資料風、白背景、細い罫線、図表中心、過度なイラストなし>
Color palette: <メインカラー>, <サブカラー>, <アクセントカラー>, <背景色>, <本文色>
Typography: <例: 大きく読みやすい日本語、見出し太字、本文は短く>
Decoration level: <例: 控えめ / 標準 / リッチ。AIっぽい装飾やテンプレ感は避ける>
Character policy: <例: キャラクターなし / 小さな案内役のみ / 人物イラストあり>
Brand constraints: <例: 会社指定カラー、使ってはいけない色、ロゴ余白など>
Must avoid: <例: 生成AIっぽい派手なグラデーション、過剰なアイコン、読めない小さい文字>
All Japanese text must be rendered clearly and accurately. Text accuracy is critical.
```

## 全スライド共通スタイル（必ず全プロンプトの冒頭に付与）

```
[デザイン方針]

Apply the design direction above consistently to every slide.
Treat the design direction as the source of truth for colors, tone, illustration density,
layout mood, typography, character use, and decoration level.
Do not invent a different visual style slide by slide.
```

## セクション扉共通レイアウト（該当スライドに追加で付与）

```
<セクション扉が必要な場合だけ記入。
例:
Section divider slide layout: large section number, bold Japanese section title,
lots of white space, same color palette as the design direction, minimal text.>
```

---

## slide_01_cover.png

```
[共通スタイル]

Purpose: <このスライドの目的>
Japanese text to render exactly:
- <タイトル>
- <サブタイトル>
Layout: <表紙のレイアウト>
Visual elements: <使う図解・背景・人物・アイコンなど>
Must avoid: <このスライドで避けること>
```

## slide_02_xxxxx.png

```
[共通スタイル]

Purpose: <このスライドの目的>
Japanese text to render exactly:
- <見出し>
- <本文または短い箇条書き>
Layout: <図解・比較表・フローなどの構成>
Visual elements: <必要な視覚要素>
Readability priority: <高 / 中 / 低。文字が多い場合は必ず高>
Must avoid: <このスライドで避けること>
```

<!--
  以降、スライド1枚につき1見出し+1コードブロックで追加していく。
  ファイル名は slide_NN_短い英語名.png の形式に統一し、
  build_pptx.js のデフォルトglob("*.png")でアルファベット順=表示順になるようにする。
-->
