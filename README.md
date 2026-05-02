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

## よくある問題

### Docker に接続できない

次のようなエラーが出る場合は、Docker Desktop の Linux Engine が起動していない可能性があります。

```text
failed to connect to the docker API
```

確認ポイント:

- Docker Desktop が起動しているか
- Linux containers モードか
- `docker version` で `Server` 側が表示されるか

### backend から Ollama に接続できない

Docker コンテナ内の `localhost` はホスト PC ではなくコンテナ自身を指します。

このプロジェクトでは `docker-compose.yaml` で次のように指定しています。

```yaml
OLLAMA_BASE_URL: http://host.docker.internal:11434
```

### frontend から `/translate` が 404 になる

frontend が自分自身のポートへ `/translate` を投げている可能性があります。

例:

```text
http://localhost:5174/translate
```

backend は通常 `http://localhost:3000/translate` です。`VITE_BACKEND_BASE_URL` を確認してください。

### CORS で失敗する

frontend と backend のポートが違う場合、ブラウザでは別オリジン扱いになります。

開発中は backend 側で frontend の origin を許可するか、Vite proxy を使って同一 origin に見せると切り分けしやすいです。

## 開発メモ

backend の翻訳プロンプトは [backend/src/index.ts](backend/src/index.ts) にあります。
