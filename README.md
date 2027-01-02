# dsh-ab-stat

**简体中文** | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

**面向 DeepSeek Harness 的 A/B 实验确定性统计与 SRM 校验插件：纯 TypeScript 精确数学实现卡方 SRM 分流检查、样本量/MDE 测算、Welch t 与两样本比例 z 检验、Bonferroni/BH 多重校正与提前偷看（Peeking）告警，杜绝大模型口算 p-value 幻觉。**

> 兼容性：DSH `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · 零原生依赖 · 详见 [市场详情（中文）](docs/MARKET-zh.md) / [Market Detail (EN)](docs/MARKET-en.md)

## 快速上手

1. 在 DSH 工作区安装插件：

```bash
dsh plugin --profile <name> add dsh-ab-stat
```

2. 确认 profile 中已挂载 `perrylink-ab-stat`：

```powershell
dsh --profile <name> --dump-config | Select-String 'perrylink-ab-stat'
```

装完后可直接试一句：`帮我检查这组 50/50 分流实验（对照组 50,120 人转化 2,506，实验组 48,890 人转化 2,542）有没有 SRM 分流异常，计算转化率提升的 z 检验 p-value 和 95% 置信区间，并给出放行建议。`

## 核心能力

- **前置 SRM 分流比卡方检验**：自动校验实验组与对照组实际进组人数是否偏离预期配比，存在 SRM 时亮红灯拦截结论。
- **样本量与 MDE 测算**：基于基线转化率、最小可检测提升（MDE）、显著性水平 alpha 与检验功效精确推算每组最小样本量与预计天数。
- **双类型指标精确假设检验**：支持转化率/点击率（两样本比例 z 检验）与连续指标（Welch t 检验），输出提升幅、p-value 与置信区间。
- **多重检验校正与提前偷看守卫**：内置 Bonferroni / Benjamini-Hochberg（FDR）校正及 O'Brien-Fleming 边界提示。

## 命令与工具

插件注册 5 个核心工具，无独立 Web UI：

| 工具名 | 权限/风险 | 用途 |
| --- | --- | --- |
| `ab_srm_check` | R0（只读） | 对各实验组实际样本量与预期配比执行卡方 SRM 检验 |
| `ab_sample_size` | R0（只读） | 计算给定基线、MDE、alpha 与 Power 下的最小样本量与预计天数 |
| `ab_analyze_metrics` | R0（只读） | 对转化率（z 检验）或连续指标（Welch t 检验）计算提升、p-value 与置信区间 |
| `ab_multiple_testing` | R0（只读） | 对多指标/多分组 p-value 列表执行 Bonferroni 与 BH（FDR）多重校正 |
| `ab_peeking_guard` | R0（只读） | 评估未跑满周期提前看数据的假阳性膨胀风险并输出放行建议 |

## 配置

零额外配置键，安装后通过 `cordis.patch.yml` 自动挂载（Cordis ID：`perrylink-ab-stat`）：

```yaml
- insert:
    - id: perrylink-ab-stat
      name: 'dsh-ab-stat'
```

## 安全边界与已知限制

- **双轴隐私边界**：全部统计检验均在本地纯数学引擎完成（`Plugin Local-Only`），零外联、零数据库读写；聚合结果与结论会进入宿主 LLM 上下文（`Egress: Unknown (Host-Managed)`）。
- **小样本边界**：极小样本量（如单组少于 30 且转化数少于 5）建议改用精确 Fisher 检验，插件会在输出中提示。
- **生态协同**：可与 `dsh-sqlbox`、`dsh-bi-canvas`、`dsh-prd-proto` 协同使用。

## 开发与许可证

```bash
pnpm install
pnpm run check
```

基于 [Apache-2.0](LICENSE) 许可证发布。
