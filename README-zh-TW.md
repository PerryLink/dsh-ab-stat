# dsh-ab-stat

[简体中文](README.md) | [English](README-en.md) | **繁體中文** | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

**面向 DeepSeek Harness 的 A/B 實驗確定性統計與 SRM 校驗外掛：純 TypeScript 實作卡方 SRM 檢定、樣本量/MDE 測算、z/Welch t 檢定、Bonferroni/BH 多重校正與提前偷看告警。**

> 相容性：DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · 零原生相依

## 快速上手

```bash
dsh plugin --profile <name> add dsh-ab-stat
```

確認 `perrylink-ab-stat` 已掛載後，即可在對話中執行 SRM 檢查、顯著性檢定與樣本量估算。

## 核心能力

- **前置 SRM 卡方檢定**：核驗實際分流比例是否偏離預期配比。
- **樣本量與 MDE 測算**：推算每組所需樣本量與預計實驗天數。
- **精確假設檢定與多重校正**：支援比例 z 檢定、Welch t 檢定、Bonferroni/BH 校正與提前偷看守衛。

## 指令與工具

| 工具名 | 權限/風險 | 用途 |
| --- | --- | --- |
| `ab_srm_check` | R0（唯讀） | 執行卡方 SRM 分流檢定 |
| `ab_sample_size` | R0（唯讀） | 測算最小樣本量與預計天數 |
| `ab_analyze_metrics` | R0（唯讀） | 計算轉化率 z 檢定或連續指標 Welch t 檢定 |
| `ab_multiple_testing` | R0（唯讀） | 執行 Bonferroni 與 BH（FDR）多重校正 |
| `ab_peeking_guard` | R0（唯讀） | 評估提前偷看假陽性膨脹風險 |

## 配置

無需額外設定鍵，透過 `cordis.patch.yml` 自動掛載（Cordis ID：`perrylink-ab-stat`）。

## 安全邊界與已知限制

- 全部工具為 R0 唯讀純數學計算，零外聯、零資料庫讀寫。
- 極小樣本量時建議改用精確 Fisher 檢定，工具會自動提示。

## 開發與授權條款

```bash
pnpm install
pnpm run check
```

採用 [Apache-2.0](LICENSE) 授權條款。
