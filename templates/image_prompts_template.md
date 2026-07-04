# <プレゼンタイトル> スライドN枚 — 画像生成プロンプト集

出力先: `<output_dir>/png/`
解像度: 1536x1024（3:2、gpt-image-1系のデフォルト出力に合わせる）、品質: high、PNG
完了したら全N枚のファイル名とサイズを一覧で報告。

## 全スライド共通スタイル（必ず全プロンプトの冒頭に付与）

```
<ここに配色・キャラクター設定・トーンなど、全スライドで固定したい要素をまとめる。
例:
Cute friendly flat illustration style for a Japanese business training presentation slide.
Clean white background with soft accent color blob decorations.
Color palette: <メインカラー>, <サブカラー>, <アクセントカラー>, ink black, white.
Two recurring mascot characters: (1) ..., (2) ...
All Japanese text must be rendered clearly and accurately — text accuracy is critical.>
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

<表紙の具体的な指示: タイトル、サブタイトル、日付、レイアウト>
```

## slide_02_xxxxx.png

```
[共通スタイル]

<このスライドの具体的な指示>
```

<!--
  以降、スライド1枚につき1見出し+1コードブロックで追加していく。
  ファイル名は slide_NN_短い英語名.png の形式に統一し、
  build_pptx.js のデフォルトglob("*.png")でアルファベット順=表示順になるようにする。
-->
