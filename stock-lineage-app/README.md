# stock-lineage-app

Bull / Bear / Judge の3人格で、単一銘柄を固定ルールで評価する Next.js MVP です。

## MVPの実装方針

- `src/lib/mock` にモック銘柄データを置き、将来はここを API データ取得層に差し替える
- `src/lib/evaluation` に評価フローを集約し、Bull / Bear の説明ロジックと Judge の採点ロジックを分離する
- `app/api/evaluate` から単一銘柄の評価 JSON を返し、UI はその結果をそのまま表示する
- DB は使わず、まずは 1 銘柄ずつ評価する最小の操作に絞る

## 想定フォルダ構成

```text
app/
  api/evaluate/route.ts
  globals.css
  layout.tsx
  page.tsx
src/
  components/evaluator-dashboard.tsx
  lib/
    evaluation/
      bear.ts
      bull.ts
      index.ts
      judge.ts
    mock/stocks.ts
  types/evaluation.ts
```

## セットアップ

```bash
npm install
```

## ローカル起動

```bash
npm run dev
```

ブラウザで `http://localhost:3000` を開くと、サンプル銘柄を選んで評価できます。

## 評価ルール

- 企業の質: 30点
- タイミング: 40点
- ストーリー / テーマ / モメンタム: 20点
- リスク適合性: 10点

判定基準:

- 80点以上 = `BUY`
- 70〜79点 = `WATCH`
- 69点以下 = `PASS`

## メモ

- Bull / Bear は構造化コメントを返すだけで、最終スコアは Judge が担当します
- モックデータの入出力形を `StockInput` に寄せているため、後から API 連携へ差し替えやすい構成です
