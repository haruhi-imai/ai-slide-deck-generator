---
name: ai-slide-deck-generator
description: 1枚完結型のイラストスライド（研修資料・説明資料など）を、設計→AI画像バッチ生成→検収→PPTX/Keynote互換ファイル化、の4フェーズパイプラインで作る。「画像でスライドを作って」「研修資料をイラストスライドにして」「PPTX/Keynoteで納品して」等の依頼で使う。
metadata:
  origin: kousuke
  repo: https://github.com/kousoeie-beep/ai-slide-deck-generator
---

# AIスライドデッキ生成（画像フルブリード方式）

テキスト・図解・キャラクターがすべて焼き込まれた「1枚完結イラストスライド」を量産し、最終的にPPTX（Keynoteでも開ける）にまとめるパイプライン。日本語ビジネス研修スライド（39枚規模）で実証済み。

## いつ使うか
- 「研修スライドを画像で作って」「イラストで説明資料を」といった、箇条書き構成をビジュアルスライドに変換する依頼
- 最終成果物としてPPTX/Keynote/PDFのいずれかを求められたとき

## アーキテクチャ: 5フェーズ

| フェーズ | 内容 |
|---|---|
| 1. 設計 | 構成（Markdown箇条書き等）→ スライド1枚ごとの画像生成プロンプト集を作成 |
| 2. 生成 | 画像生成AI（gpt-image-1系など）でPNGを一括生成 |
| 3. 検収 | 全件の解像度・サイズ機械検証＋サンプル目視、必要なら全数目視QA |
| 4. 組版 | `scripts/build_pptx.js` でPPTX化 |
| 5. QA | `scripts/qa_report.js` で機械チェック＋目視チェックリストをMarkdown化 |

画像生成の実行主体はどれでもよい（Codex CLI/MCP、他社の画像生成API、手動生成など）。本Skillが担うのはプロンプト設計・検収・PPTX組版・QA記録の部分。

## フェーズ1: 設計（プロンプト集の作り方）

`templates/image_prompts_template.md` をコピーして使う。1枚のmdファイルに以下を書く：

- **冒頭に「全スライド共通スタイル」ブロック**を1つ定義する（配色・キャラクター設定・トーンを固定し、全プロンプトの先頭に必ず付与する）。これがないとスライドごとにテイストがブレる
- セクション扉が複数ある構成なら「セクション扉共通レイアウト」も別途定義し、該当スライドにだけ追加で付与する
- 各スライドは `## slide_NN_短い英語名.png` の見出し＋コードブロックでプロンプト本文
- 文字が多いスライド（全文引用・比較表）は「可読性優先」の一文を明示的に入れる

## フェーズ2: 生成（バッチ分割が必須）

**学び（実運用で実際に発生した失敗）**: 画像生成を担うAIエージェントに30枚超を1回のリクエストにまとめると、接続が長時間化しタイムアウト・切断が起きやすい。

→ **9〜11枚ずつのバッチに分割**して連続依頼する。Codex MCP（`mcp__plugin_second-opinion_codex__codex` / `codex-reply`）を使う場合は、1バッチ目は新規セッション開始、以降は同じ `threadId` で会話継続する。

初回の依頼（Brief）には以下を明記する：
- 出力先ディレクトリ
- 解像度・quality（例: 1536x1024, high, PNG）
- 「全スライド共通スタイル」を必ず先頭に付与すること
- 崩れた場合の再生成上限（例: 1枚あたり最大2回、それでもダメなら最良版を保存し申し送り）
- ローカルでの文字合成（Pillow等）は禁止し、画像生成モデルに直接文字を焼き込ませる

## フェーズ3: 検収

機械検証（必須・全数）：
```bash
for f in *.png; do
  sips -g pixelWidth -g pixelHeight "$f"   # macOS。Linuxなら `identify -format "%wx%h\n" "$f"` (ImageMagick)
done
```
- ファイル数に欠番がないか
- 解像度が全部同じか
- ファイルサイズに極端な外れ値がないか（生成失敗の兆候）

目視検収（サンプル必須、全数はコスト次第）：
- 代表的な数枚（表紙・表組み・全文引用・Before/After比較・複雑な図）を直接見る
- tofu（□）・文字化け・レイアウト崩れがないか確認
- 可能なら別セッション/別エージェントに全数の目視チェックを依頼する（自分で作った直後は見落としやすい）

## フェーズ4: 組版（PPTX化・重要な落とし穴あり）

**学び（実運用で実際に発生した失敗）**: gpt-image-1系の出力は多くの場合 **1536x1024 = 3:2比率**であり、**16:9ではない**。16:9キャンバスに `cover` フィットで配置すると上下がクロップされ、スライド下部に焼き込まれたバナーやまとめ文が切れる。

→ `scripts/build_pptx.js` は画像の実ピクセル比率を自動検出し、**その比率のままカスタムレイアウトを作ってクロップなしで全面配置**する。

```bash
npm install -g pptxgenjs   # 初回のみ
NODE_PATH=$(npm root -g) node scripts/build_pptx.js \
  --dir "/path/to/png" \
  --out "/path/to/output.pptx" \
  --pattern "slide_*.png" \
  --title "プレゼンタイトル"
```

### 代替ルート: 編集可能PPTX直組み

企業説明・事実紹介・採用説明など、**文字の正確性や後編集性が画像表現より重要**な資料では、PNGフルブリード方式にこだわらず `pptxgenjs` で図形・テキストを直接組む。

使う条件：
- 画像生成AIが未接続、または日本語文字崩れのリスクを避けたい
- 数値・固有名詞・出典URLを正確に入れたい
- PowerPoint/Keynote上でユーザーが後から文言や図形を編集したい

推奨配置：
```text
output/<project_slug>/
  build_<project_slug>.js
  <project_slug>.pptx
  README.md              # 参照元、作成日、注意点
  <project_slug>.pptx.png # 任意。Quick Look等の表紙プレビュー
```

このルートでも、PPTXを再生成できるスクリプトを残し、参照元・作成日・非公式資料である旨をREADMEまたは出典スライドに残す。

## フェーズ5: QAレポート（必須）

`scripts/qa_report.js` で、提出前の確認結果をMarkdownとして残す。

```bash
node scripts/qa_report.js \
  --dir "/path/to/png" \
  --pptx "/path/to/output.pptx" \
  --out "/path/to/qa_report.md" \
  --pattern "slide_*.png" \
  --title "プレゼンタイトル" \
  --audience "社外向け" \
  --expected-count 8
```

レポートに含まれるもの：
- 総合判定（提出候補 / 要確認 / 再生成・修正必須）
- PNG枚数、画像比率、ファイル名重複、連番欠番、ファイルサイズ外れ値
- PPTXファイル存在・形式チェック
- 文字可読性、内容一致、論理構成、社外公開リスク、ブランド/ロゴ、画像破綻、一貫性の目視チェックリスト
- スライド別のレビュー記録欄
- 最終判断ログ

機械チェックが全て通っても、`--visual-reviewed` を付けない限り総合判定は「目視QA待ち」になる。社外提出前に人間または別エージェントで目視確認し、必要なら `--visual-reviewed` 付きでレポートを再生成する。

### 組版後の追加ビジュアルQA（推奨）

1. python-pptx等で機械検証（画像1枚のみ・位置ズレなしを全スライドで確認）
2. LibreOfficeでPDF変換 → `pdftoppm` でJPEG化
3. 別エージェント/別セッションに画像を渡し、クロップ・引き伸ばし・バナー欠け・文字化け・並び順を全数目視チェックさせる

```bash
soffice --headless --convert-to pdf output.pptx
pdftoppm -jpeg -r 100 output.pdf slide
```

（macOSでLibreOfficeが `soffice` コマンドとしてPATHに無い場合は `/Applications/LibreOffice.app/Contents/MacOS/soffice` を直接呼ぶか、`brew install --cask libreoffice` 後にシンボリックリンクを作る）

### 軽量PPTXチェック（最低限）

LibreOffice/Popplerが無い環境でも、最低限以下を実行する：

```bash
file output.pptx
unzip -l output.pptx | rg 'ppt/slides/slide[0-9]+.xml'
```

macOSなら表紙レンダリング確認としてQuick Lookサムネイルも使える：

```bash
qlmanage -t -s 1600 -o /path/to/outdir output.pptx
```

PDF変換QAができない場合は、最終報告やQAメモに「PDF変換による全スライド目視QAは未実施」と明記する。

## 出力形式の使い分け

- **PPTX**（本Skillの標準出力）: PowerPoint/Keynoteどちらでも開ける。編集・上書き前提ならこれ
- PDF一本化だけでよい場合は `img2pdf` で直接結合してもよい（PPTXより軽量だが編集不可）

## 既知の注意点

- 実在企業・人物・製品・市場情報を扱う資料では、売上高、社員数、CEO、拠点数、規制、価格などが変わる。必ず公式サイト・決算資料・一次情報を確認し、確認日と参照元を成果物に残す
- 企業ロゴ、ブランドカラー、商標、公式写真を使う場合は利用許可・利用条件を確認する。非公式サンプルなら、その旨を表紙・出典スライド・READMEのいずれかに明記する
- 画像生成はモデルの気まぐれで表セル内の細かい文字が崩れることがある。致命的でなければ許容し、口頭補足に任せる運用でよい
- 大量生成・大容量ファイル（PPTX/PDFが数十MB）をgit管理する場合は、GitHubの単体100MB上限とLFS推奨50MB超の警告に注意。生成物自体は`.gitignore`対象にし、このリポジトリにはロジックだけを残す運用を推奨
