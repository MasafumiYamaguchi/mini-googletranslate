# mini-googletranslate

ローカルの Ollama を使って、日本語テキストを英語へ翻訳する小さな翻訳 API と React フロントエンドです。

## 構成

- `backend`: Hono + Node.js の翻訳 API
- `frontend`: React + Vite の簡易 UI
- `Ollama`: 翻訳モデルの実行環境

通信の流れは次の通りです。

```text
browser -> frontend -> backend /translate -> Ollama /api/generate
```

## 必要なもの

- Docker Desktop
- Node.js
- Ollama
- Ollama model: `qwen3:0.6b`

モデルが未取得の場合は、先に Ollama 側で取得します。

```powershell
ollama pull qwen3:0.6b
```

## Backend を Docker で起動

ルートディレクトリで実行します。

```powershell
docker compose up -d --build
```

起動確認:

```powershell
Invoke-RestMethod -Uri http://localhost:3000/ -Method GET
```

`Hello Hono!` が返れば backend は起動しています。

翻訳 API の確認:

```powershell
$body = @{ text = 'こんにちは' } | ConvertTo-Json
Invoke-RestMethod -Uri http://localhost:3000/translate -Method POST -ContentType 'application/json; charset=utf-8' -Body $body
```

期待するレスポンス形式:

```json
{
  "translatedText": "Hello"
}
```

## Frontend をローカルで起動

別ターミナルで `frontend` に移動します。

```powershell
cd frontend
npm install
npm run dev
```

ブラウザで Vite が表示した URL を開きます。例:

```text
http://localhost:5174
```

backend を別ポートや別ホストで動かす場合は、Vite の環境変数として backend の URL を渡します。

```text
VITE_BACKEND_BASE_URL=http://localhost:3000
```

## Frontend を Docker イメージとしてビルド

```powershell
cd frontend
docker build -t mini-googletranslate-frontend .
```

この Dockerfile は Vite dev server ではなく、`npm run build` で作った `dist` を nginx で配信します。

## API 仕様

### `POST /translate`

リクエスト:

```json
{
  "text": "今日は自宅サーバーで翻訳APIを作っています。"
}
```

レスポンス:

```json
{
  "translatedText": "Today, I'm building a translation API on my home server."
}
```

