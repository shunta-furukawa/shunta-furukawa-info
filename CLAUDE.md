# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## キャラクターの変更

- 作業前に [character/DESIGN.md](character/DESIGN.md) と原画 [logo.jpg](themes/shunta-furukawa-info/static/images/logo.jpg)、[avatar.png](themes/shunta-furukawa-info/static/images/world/avatar.png) を実際に開く。実装、旧プレビュー、テストと食い違う場合は logo.jpg を優先する。
- 承認済みの設定を無断で変更しない。新規設定と正式な変更はオーナーの明示的な承認を得て、対象と版を [変更履歴](character/CHANGELOG.md) に記録する。候補は未承認のまま区別し、デザイン確定前に新モデルを制作しない。
- 造形・描画・動作の変更は、カメラ、画角、解像度、照明、ポーズをそろえた正面・斜め45度・側面・背面の新旧比較をDraft PRに添付する。原画と縮小表示を目視で照合し、テストの合格だけで品質を判定しない。

## プロジェクト概要

個人ポートフォリオサイト（shunta-furukawa.info）のHugoプロジェクト。GitHub Pagesでホスティング。

## 開発コマンド

```bash
# ローカルサーバー起動（http://localhost:1313）
make serve          # または hugo server

# サイトビルド（publicディレクトリに出力）
make build          # または hugo

# 新規記事作成
make new NAME=<記事名>   # または hugo new posts/<記事名>.md
```

## デプロイ手順

`public`ディレクトリはGitHub Pages用の別リポジトリ（`shunta-furukawa/shunta-furukawa.github.io`）としてサブモジュール管理されている。

```bash
# ワンライナー: ビルド → public を push → 本リポジトリを push
make deploy

# コミットメッセージをカスタマイズする場合
make deploy MSG="記事を追加" DEPLOY_MSG="Deploy: 記事を追加"
```

手動でやる場合は以下と同等:

```bash
hugo
cd public && git add . && git commit -m "Deploy updates" && git push origin master && cd ..
git add . && git commit -m "Update site content" && git push origin master
```

## アーキテクチャ

### テーマ構造
- **テーマ**: `themes/shunta-furukawa-info/` （カスタムテーマ）
- **ベースレイアウト**: `layouts/_default/baseof.html` → head, header, main, footer
- **トップページ**: `layouts/index.html` → ヒーローセクション、スキルセクション
- **ストーリーページ**: `layouts/story/single.html` → キャリア・経歴表示

### データ駆動コンテンツ
`data/`ディレクトリのYAMLファイルでコンテンツを管理:

- **`data/skills/`**: スキルセット情報（weight, category, color, items配列）
  - `weight` フィールドで表示順を制御（テンプレート側で `sort ... "weight"`）
- **`data/stories/`**: キャリア・経歴情報（title, period, descriptions, skills）
  - ファイル名は年月（`_YYYYMM.yaml`）

### CSS構成
`themes/shunta-furukawa-info/assets/css/`:
- `main.css` - 共通スタイル
- `hero.css` - ヒーローセクション
- `skill.css` - スキル表示
- `story.css` - ストーリーページ
- `siteheader.css` - ヘッダー

### 外部ライブラリ
- [AOS](https://github.com/michalsnik/aos) - スクロールアニメーション
