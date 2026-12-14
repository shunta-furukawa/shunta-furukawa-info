# Repository Guidelines

## キャラクターの変更

- 作業前に [character/DESIGN.md](character/DESIGN.md) と原画 [logo.jpg](themes/shunta-furukawa-info/static/images/logo.jpg)、[avatar.png](themes/shunta-furukawa-info/static/images/world/avatar.png) を実際に開く。実装、旧プレビュー、テストと食い違う場合は logo.jpg を優先する。
- 承認済みの設定を無断で変更しない。新規設定と正式な変更はオーナーの明示的な承認を得て、対象と版を [変更履歴](character/CHANGELOG.md) に記録する。候補は未承認のまま区別し、デザイン確定前に新モデルを制作しない。
- 造形・描画・動作の変更は、カメラ、画角、解像度、照明、ポーズをそろえた正面・斜め45度・側面・背面の新旧比較をDraft PRに添付する。原画と縮小表示を目視で照合し、テストの合格だけで品質を判定しない。

## Project Structure

This repository is a Hugo-based personal portfolio site for `shunta-furukawa.info`, deployed via GitHub Pages.

- `hugo.toml`: site configuration (baseURL, language, theme selection).
- `themes/shunta-furukawa-info/`: custom theme (layouts, assets, static files).
  - `layouts/`: Hugo templates (e.g., `layouts/_default/baseof.html`, `layouts/index.html`).
  - `assets/`: source CSS/JS (e.g., `assets/css/*.css`, `assets/js/main.js`).
  - `static/`: images/fonts served as-is.
- `data/`: YAML-driven content used by templates.
  - `data/skills/_N_<category>.yaml`: skill categories (prefix `_1_`, `_2_` controls display order).
  - `data/stories/_YYYYMM.yaml`: timeline entries (file name controls sorting).
- `archetypes/default.md`: front matter template for new content.
- `public/`: deployment output (Git submodule for GitHub Pages). Avoid editing by hand.

## Build, Test, and Development Commands

Prerequisites: Hugo (extended recommended) and Git.

- `git clone --recurse-submodules <repo>`: clone including the `public/` submodule.
- `git submodule update --init --recursive`: (re)initialize submodules.
- `hugo server -D`: run locally at `http://localhost:1313` (use `-D` to preview drafts).
- `hugo new posts/<name>.md`: create a new post from `archetypes/default.md`.
- `hugo`: build the site into `public/`.

## Coding Style & Naming Conventions

- Prefer the existing formatting in each file type (HTML templates: 2-space indent; CSS/YAML: match surrounding style).
- Keep YAML keys stable and ordered (`category`, `color`, `items`), and use UTF-8 (Japanese text is common).
- Name new skill files with an order prefix: `data/skills/_7_<topic>.yaml`. Name stories as `_YYYYMM.yaml`.

## Testing Guidelines

Run `node --test tests/*.mjs` with Node.js 24. Validate site changes by:

- Running `hugo server -D` and checking key pages (top, posts, story).
- Running `hugo` to ensure the build completes without errors.

## Commit & Pull Request Guidelines

- Commits in this repo are typically short, descriptive messages (often Japanese). Keep one logical change per commit.
- For PRs: describe the user-visible change, include screenshots for layout/style updates, and note any deployment impact.

## Deployment Notes

Deployment updates the `public/` submodule:

1. `hugo`
2. `cd public && git add . && git commit -m "Deploy updates" && git push origin master`
3. Commit/push this repo to `master`.

