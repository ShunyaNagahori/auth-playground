# Auth Playground

認証システムの勉強用

## 必要な環境

- Node.js (v18以上推奨)
- pnpm (v10.28.0)

## セットアップ

### 1. 依存関係のインストール

```bash
pnpm install
```

### 2. データベースのセットアップ

```bash
cd apps/middle-server
pnpm prisma migrate dev
```

### 3. Prisma Client の生成

```bash
cd apps/middle-server
pnpm prisma generate
```

### 4. シードデータの投入（オプション）

```bash
cd apps/middle-server
pnpm run seed
```

## 開発サーバーの起動

```bash
cd apps/middle-server
pnpm run dev
```

サーバーは `http://localhost:4000` で起動します。

## API エンドポイント

### 1. トークン発行

```bash
curl -X POST http://localhost:4000/auth/token \
  -H "x-api-key: <APIキー>"
```

レスポンス:
```json
{
  "accessToken": "...",
  "expiresAt": "...",
  "refreshToken": "...",
  "refreshExpiresAt": "..."
}
```

### 2. トークン更新

```bash
curl -X POST http://localhost:4000/auth/refresh \
  -H "Authorization: Bearer <refreshToken>"
```

### 3. ユーザー情報取得

```bash
curl -X GET http://localhost:4000/me \
  -H "Authorization: Bearer <accessToken>"
```

## プロジェクト構成

```
apps/middle-server/
├── prisma/
│   ├── schema.prisma      # データベーススキーマ
│   └── seed.ts            # シードデータ
├── src/
│   └── index.ts           # メインアプリケーション
└── lib/
    ├── prisma.ts          # Prisma Client
    ├── auth.ts            # 認証関連の関数
    └── token.ts            # トークン生成関数
```
