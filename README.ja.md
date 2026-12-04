<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./assets/logo/logo-dark.svg">
    <img alt="ak" src="./assets/logo/logo-light.svg" width="180">
  </picture>
</p>

<h3 align="center">依頼から検証済みの引き渡しまで、ひとつのコマンドで</h3>

<p align="center">
  <a href="README.md">English</a> · <a href="README.vi.md">Tiếng Việt</a> · <b>日本語</b>
</p>

<p align="center">
  <img alt="Claude Code" src="https://img.shields.io/badge/Claude_Code-supported-c2410c">
  <img alt="Codex" src="https://img.shields.io/badge/Codex-supported-c2410c">
  <img alt="Cursor" src="https://img.shields.io/badge/Cursor-supported-c2410c">
  <img alt="Antigravity" src="https://img.shields.io/badge/Antigravity-supported-c2410c">
  <a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-57534e"></a>
</p>

---

| コマンド | 得られるもの |
|---|---|
| `/ak` | エージェントに作業を依頼し、変更内容と検証結果を受け取ります。 |
| `/ak:vibe` | 参考画面をもとに UI を設計・実装し、コードの前にモックアップを確認します。 |
| `templates/docs` | コードの前に書く BA ドキュメント一式：憲章、要件、画面、意思決定。 |

<p align="center">
  <img src="docs/ak-workflow.gif" alt="ak の流れ：理解、レッドチーム、コード変更、検証、引き渡し" width="380">
</p>

## 1. AK をインストールする

Git、Bash、Python 3 を用意し、Codex の場合はターミナルで次を実行します。

```bash
git clone --branch develop https://github.com/vantrong2405/dev-workflow.git ak
cd ak
bash install.sh --codex
```

Claude Code、Cursor、Antigravity では、それぞれ `--claude`、`--cursor`、`--agy` に置き換えます。グローバルインストールはクローンへのリンクを使うため、フォルダはその場所に残してください。→ [インストールと更新](docs/INSTALL.md)

1 つのプロジェクトだけに入れる場合は、プロジェクトのルートで次を実行します。クローンは残りません。

```bash
curl -fsSL https://raw.githubusercontent.com/vantrong2405/dev-workflow/develop/get.sh | bash
```

## 2. プロジェクトを開いて依頼する

エージェントで**開発対象のリポジトリ**を開き、新しいセッションのチャットに依頼を入力します。スキル選択式のホストでは AK の `start` を選び、依頼内容を入力します。

```text
/ak CSV エクスポートに選択中のフィルターを反映し、絞り込んだ例で確認してください。
```

検証の深さは自動で選ばれます。小さな修正には `--quick`、作業記録を残す場合は `--standard`、独立レビューが必要な場合は `--strict` を指定できます。P0 とリリース準備には Strict が適用されます。

## 3. UI を設計する場合は Visualize で画面を選ぶ

クローンした AK の `docs/visualize.html` をブラウザで開き、キットと画面を選びます。例は **Hỗ Trợ Nhanh → Hộp thư**（サポート受信箱）です。既存のテーマを使う場合は、その旨を伝えて次に進めます。

<table>
  <tr>
    <td width="50%"><a href="docs/visualize.html"><img src="assets/readme/visualize.jpg" alt="20 種類の UI キットを並べた Visualize ギャラリー"></a></td>
    <td width="50%"><img src="docs/vibe-previews/kits/helpdesk/hd-inbox.webp" alt="Hỗ Trợ Nhanh キットの受信箱画面"></td>
  </tr>
  <tr>
    <td align="center"><sub>Visualize ギャラリー · 20 キット</sub></td>
    <td align="center"><sub>参考画面：Hỗ Trợ Nhanh → Hộp thư</sub></td>
  </tr>
</table>

プロジェクトのチャットで、参考画面、変更内容、希望する成果物を指定します。

```text
/ak:vibe Hỗ Trợ Nhanh の Hộp thư を参考に、絞り込み結果が0件の画面を設計してください。フィルター解除ボタンを付けてください。今回はモックアップのみです。
```

## 4. 結果を確認する

設計では画像を確認し、修正点を伝え、採用する版を承認します。実装も必要ならビルドを依頼して計画を承認し、引き渡し時に差分と実際のアプリの検証結果を確認します。→ [Vibe の流れ](docs/vibe.html) · [利用ガイド](docs/USER-GUIDE.ja.md)

## 5. 新規プロジェクトでは BA ドキュメントを先に書く <sub>（任意）</sub>

コードを書く前に、`templates/docs/` をプロダクトのリポジトリへ `.docs/` としてコピーします。プロジェクト憲章や要件から画面ワイヤーフレームまでの業務分析ドキュメント 12 本に、要件台帳と意思決定ログを加えた HTML のセットです。各セクションに書き方ガイドと記入例があり、すべての ID は定義箇所へリンクします。

<table>
  <tr>
    <td width="50%"><img src="assets/readme/ba-docs-index.jpg" alt="BA ドキュメント一式の概要ページ"></td>
    <td width="50%"><img src="assets/readme/ba-docs-wireframes.jpg" alt="番号付き注記のあるワイヤーフレームページ"></td>
  </tr>
  <tr>
    <td align="center"><sub>概要：5 フェーズ・12 ドキュメント</sub></td>
    <td align="center"><sub>注記と画面状態付きのワイヤーフレーム</sub></td>
  </tr>
</table>

```bash
cp -R ak/templates/docs your-product/.docs
cd your-product/.docs && python3 -m http.server 8000   # http://localhost:8000 を開く
```

その後、`index.html` の **Khi sao chép**（コピー時）チェックリストに従ってください。`.docs/` があれば `/ak` と `/ak:vibe` は要件登録簿を先に読み、`BR-`・`FR-`・`UC-`・`US-` の ID を spec と plan に引用します。`.docs/` のない新規アプリでは `/ak:vibe` がこのセットをコピーするか確認します。

---

<p align="center">
  <a href="docs/catalog.html">コマンド一覧</a> ·
  <a href="docs/pilot/README.md">ベンチマーク</a> ·
  <a href="STRUCTURE.md">リポジトリ構成</a> ·
  <a href="LICENSE">MIT ライセンス</a>
</p>
