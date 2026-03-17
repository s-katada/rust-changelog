# rust-changelog

Rustの各バージョン間の変更点を表示するWebアプリ。

## アーキテクチャ

```
Frontend (React + Vite + Tailwind)  →  Backend (Axum on Cloudflare Workers)
Cloudflare Pages                        Cloudflare Workers (WASM)
```

- **バックエンド**: Axum (Rust) を Cloudflare Workers 上で WASM 実行。RELEASES.md をビルド時に埋め込み、インメモリでパースして JSON API として提供
- **フロントエンド**: React 19 + Vite + Tailwind CSS v4 の SPA

## API

| エンドポイント | 説明 |
|---------------|------|
| `GET /api/versions` | バージョン一覧 (version, date) |
| `GET /api/versions/:version` | バージョン詳細 (カテゴリ別変更点) |
| `GET /api/compare?from=X&to=Y` | バージョン間の変更点比較 |

## 主要機能

- バージョン一覧 (タイムライン表示)
- バージョン詳細 (Language / Compiler / Libraries 等カテゴリ別)
- バージョン比較 (2つのバージョン間の全変更点)
- カテゴリフィルタ / キーワード検索

## 開発環境

### 前提条件

- [Nix](https://nixos.org/) (flake対応)
- [direnv](https://direnv.net/) (推奨)

### セットアップ

```bash
# direnv で自動的に nix develop が有効化される
cd rust-changelog
direnv allow

# RELEASES.md のダウンロード (初回のみ)
bash scripts/download-releases.sh
```

### ローカル開発

```bash
# バックエンド (localhost:8787)
cd backend
wrangler dev

# フロントエンド (localhost:5173, APIは8787にプロキシ)
cd frontend
npm install  # 初回のみ
npm run dev
```

## ディレクトリ構成

```
rust-changelog/
├── backend/           # Cloudflare Workers (Rust/Axum)
│   ├── Cargo.toml
│   ├── wrangler.toml
│   └── src/
│       ├── lib.rs         # Workers エントリーポイント + Axum ルーター
│       ├── parser.rs      # RELEASES.md パーサー
│       ├── models.rs      # データモデル
│       └── handlers.rs    # API ハンドラー
├── frontend/          # Cloudflare Pages (React SPA)
│   ├── package.json
│   ├── vite.config.ts
│   └── src/
│       ├── pages/         # Home, VersionDetail, Compare
│       └── components/    # VersionList, SearchBar, CategoryFilter 等
├── data/
│   └── RELEASES.md    # ビルド時埋め込みデータ
├── scripts/
│   └── download-releases.sh
└── flake.nix          # 開発環境 (Rust, Node.js, wasm-pack, wrangler)
```

## デプロイ

```bash
# バックエンド (Cloudflare Workers)
cd backend
wrangler deploy

# フロントエンド (Cloudflare Pages)
cd frontend
npm run build
wrangler pages deploy dist
```

## データ更新

Rustの新バージョンリリース時 (約6週間ごと):

```bash
bash scripts/download-releases.sh
cd backend && wrangler deploy
```
