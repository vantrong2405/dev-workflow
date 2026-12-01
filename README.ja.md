<img alt="ak" src="./assets/logo/logo-light.svg" width="200">

# ak

[English](README.md) · [Tiếng Việt](README.vi.md) · **日本語**

日々の開発作業には `/ak`、UI の設計や実装には `/ak:vibe` を使います。実装後は変更内容と検証結果を確認できます。

## 1. AK をインストールする

Git、Bash、Python 3 を用意し、Codex の場合はターミナルで次を実行します。

```bash
git clone --branch develop https://github.com/vantrong2405/dev-workflow.git ak
cd ak
bash install.sh --codex
```

Claude Code、Cursor、Antigravity では、それぞれ `--claude`、`--cursor`、`--agy` に置き換えます。グローバルインストールはクローンへのリンクを使うため、フォルダはその場所に残してください。[インストールと更新](docs/INSTALL.md)

## 2. プロジェクトを開いて依頼する

エージェントで**開発対象のリポジトリ**を開き、新しいセッションのチャットに依頼を入力します。スキル選択式のホストでは AK の `start` を選び、依頼内容を入力します。

```text
/ak CSV エクスポートに選択中のフィルターを反映し、絞り込んだ例で確認してください。
```

検証の深さは自動で選ばれます。小さな修正には `--quick`、作業記録を残す場合は `--standard`、独立レビューが必要な場合は `--strict` を指定できます。P0 とリリース準備には Strict が適用されます。

## 3. UI を設計する場合は Visualize で画面を選ぶ

クローンした AK の `docs/visualize.html` をブラウザで開き、キットと画面を選びます。例は **Hỗ Trợ Nhanh → Hộp thư**（サポート受信箱）です。既存のテーマを使う場合は、その旨を伝えて次に進めます。[Visualize](docs/visualize.html)

プロジェクトのチャットで、参考画面、変更内容、希望する成果物を指定します。

```text
/ak:vibe Hỗ Trợ Nhanh の Hộp thư を参考に、絞り込み結果が0件の画面を設計してください。フィルター解除ボタンを付けてください。今回はモックアップのみです。
```

## 4. 結果を確認する

設計では画像を確認し、修正点を伝え、採用する版を承認します。実装も必要ならビルドを依頼して計画を承認し、引き渡し時に差分と実際のアプリの検証結果を確認します。[Vibe の流れ](docs/vibe.html) · [利用ガイド](docs/USER-GUIDE.ja.md)

[コマンド一覧](docs/catalog.html) · [ベンチマーク](docs/pilot/README.md) · [リポジトリ構成](STRUCTURE.md) · [MIT ライセンス](LICENSE)
