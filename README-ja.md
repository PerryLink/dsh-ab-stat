# dsh-ab-stat

[简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | **日本語** | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

**DeepSeek Harness 向けの純粋 TypeScript 決定論的 A/B テスト統計エンジン。カイ二乗 SRM 検証、MDE/サンプルサイズ設計、z/Welch t 検定、Bonferroni/BH 補正、ピーキング警告を提供します。**

> 互換性：DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · ネイティブ依存ゼロ

## クイックスタート

```bash
dsh plugin --profile <name> add dsh-ab-stat
```

`perrylink-ab-stat` の有効化を確認後、チャットから SRM 検査や有意差検定を実行できます。

## コア機能

- **事前 SRM カイ二乗検定**：割当比率の偏りを検出し、信頼できない実験結果をブロック。
- **サンプルサイズ・MDE 計算**：基準率・MDE・有意水準・検出力から必要サンプル数と期間を算出。
- **正確な検定と多重補正**：2 群比率 z 検定、Welch t 検定、Bonferroni/BH（FDR）補正、ピーキング警告。

## コマンドとツール

| ツール名 | 権限/リスク | 用途 |
| --- | --- | --- |
| `ab_srm_check` | R0（読取専用） | カイ二乗 SRM 割当検査を実行 |
| `ab_sample_size` | R0（読取専用） | 必要サンプル数と予定日数を算出 |
| `ab_analyze_metrics` | R0（読取専用） | z 検定または Welch t 検定でリフト・p 値・信頼区間を算出 |
| `ab_multiple_testing` | R0（読取専用） | 複数 p 値に対し Bonferroni / BH（FDR）補正を適用 |
| `ab_peeking_guard` | R0（読取専用） | 途中確認（ピーキング）による偽陽性リスクを評価 |

## 設定

追加の設定キーは不要です。`cordis.patch.yml`（Cordis ID: `perrylink-ab-stat`）により自動マウントされます。

## セキュリティ境界と制限事項

- すべて R0 読取専用の純粋な数値計算で、ネットワークや DB へのアクセスはゼロです。
- 極小サンプル時は正確 Fisher 検定の併用を推奨します。

## 開発とライセンス

```bash
pnpm install
pnpm run check
```

[Apache-2.0](LICENSE) ライセンスで公開されています。
