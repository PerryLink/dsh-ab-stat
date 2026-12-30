# dsh-ab-stat

[![npm version](https://img.shields.io/npm/v/dsh-ab-stat?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-ab-stat)
[![License: Apache-2.0](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE)
[![dshfind downloads](https://dshfind.com/api/badge/PerryLink/dsh-ab-stat?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-ab-stat?ref=badge)

简体中文 | [English](README-en.md)

**面向 DeepSeek Harness 的 A/B 实验确定性统计与 SRM 校验插件：纯 TypeScript 精确数学实现卡方 SRM 分流检查、样本量/MDE 测算、Welch t 与两样本比例 z 检验、Bonferroni/BH 多重校正与提前偷看（Peeking）告警，杜绝大模型口算 p-value 幻觉。**

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · Zero native deps
<!-- /automd:compat -->

> **双轴隐私边界**：轴1 执行隔离：`Plugin Local-Only`（全部统计检验均在本地纯数学引擎完成，零外联、零数据上传）；轴2 端到端数据边界：`Egress: Unknown (Host-Managed)`（聚合统计结果、置信区间与放行结论会进入宿主 LLM 上下文，取决于宿主机模型端点）。

## 简介

`dsh-ab-stat`（Cordis 行 ID `perrylink-ab-stat`）面向增长产品经理、数据分析师与算法工程师。大模型直接估算 p-value 和置信区间极易出错，而上线一个存在分流偏差（SRM）或“提前偷看”导致的假阳性实验往往会带来严重业务损失。本插件提供零后端、零 Python/SciPy 依赖的纯 TypeScript 精确统计学引擎，一键输出“放行 / 拦截 / 继续观察”的实验健康体检单。

## 快速上手

1. 在 DSH 工作区安装插件：

```bash
dsh plugin --profile <name> add dsh-ab-stat
```

2. 确认 profile 中已挂载 `perrylink-ab-stat`：

```powershell
dsh --profile <name> --dump-config | Select-String 'perrylink-ab-stat'
```

### 装完后第一句试试

> 帮我检查这组 50/50 分流实验（对照组 50,120 人转化 2,506，实验组 48,890 人转化 2,542）有没有 SRM 分流异常，计算转化率提升的 z 检验 p-value 和 95% 置信区间，并给出放行建议。

卸载请执行 `dsh plugin --profile <name> remove dsh-ab-stat`。


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **前置 SRM 分流比卡方检验**：自动校验实验组与对照组实际进组人数是否偏离预期配比（如 50/50），存在 SRM 时强制亮红灯拦截结论。
- **实验前样本量与 MDE 测算**：基于基线转化率、最小可检测提升（MDE）、显著性水平 $\alpha$ 与检验功效 $1-\beta$ 精确推算每组所需样本量与预计实验天数。
- **双类型指标精确假设检验**：同时支持转化率/点击率（两样本比例 z 检验）与客单价/时长（Welch t 检验），输出相对/绝对提升、p-value 与置信区间。
- **多重假设检验校正**：内置 Bonferroni 与 Benjamini-Hochberg（FDR）校正，防止多指标/多实验组“总有一个显著”的假阳性陷阱。
- **提前偷看（Peeking）膨胀告警**：基于当前已跑天数、目标样本进度与查看频次评估一类错误膨胀风险，给出继续跑满或 O'Brien-Fleming 边界提示。

## 工作原理

全部概率分布近似（标准正态 CDF、卡方分布与学生 t 分布）均在 `src/core/` 以纯 TypeScript 确定性数值算法实现，无任何随机模拟抖动或外部数学库依赖，保证同一组数据在任何平台输出完全一致的精确数值。

## 命令、工具与界面

插件注册 5 个核心工具，无独立 Web UI：

| 工具名 | 权限/风险 | 用途 |
| --- | --- | --- |
| `ab_srm_check` | R0（只读） | 对各实验组实际样本量与预期配比执行卡方 SRM 检验 |
| `ab_sample_size` | R0（只读） | 计算给定基线、MDE、$\alpha$ 与 Power 下的最小样本量与预计天数 |
| `ab_analyze_metrics` | R0（只读） | 对转化率（z 检验）或连续指标（Welch t 检验）计算提升、p-value 与置信区间 |
| `ab_multiple_testing` | R0（只读） | 对多指标/多分组 p-value 列表执行 Bonferroni 与 BH（FDR）多重校正 |
| `ab_peeking_guard` | R0（只读） | 评估未跑满周期提前看数据的假阳性膨胀风险并输出放行守卫建议 |

## 配置

```yaml
- insert:
    - id: perrylink-ab-stat
      name: 'dsh-ab-stat'
```

## 安全边界、权限与已知限制

- **纯数学无状态**：全部工具为 R0 只读纯计算，不读写业务数据库，不产生副作用。
- **正态近似边界**：极小样本量（如单组 $< 30$ 且转化数 $< 5$）时建议改用精确 Fisher 检验，插件会在结果中给出小样本提示。

## 兼容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **Peer Dependencies**：`@deepseek-ai/dsh-tools >=0.4.0-rc.1 <0.5.0-0`、`@deepseek-ai/cordis >=4.0.5 <5.0.0`

## FAQ

- **为什么 SRM 没通过就不能看后面的转化率显著性？**
  SRM 意味着分流埋点、缓存或过滤逻辑已受损，样本不再随机，此时计算出的任何显著提升都不可信。
- **需要安装 Python / SciPy / R 吗？**
  不需要。纯 TypeScript 数值引擎在 Node 24 下毫秒级返回。
- **同时看 10 个指标时如何防止假阳性？**
  把 10 个指标的 p-value 交给 `ab_multiple_testing` 做 BH（FDR）或 Bonferroni 校正后再下结论。

## 生态与互操作

可与 `dsh-sqlbox`（直接从业务库拉取实验聚合指标）、`dsh-bi-canvas`（出实验复盘看板）及 `dsh-prd-proto`（实验前埋点核对）无缝协同。

## 开发与许可证

```bash
pnpm install
pnpm run check
```

基于 Apache-2.0 许可证发布。

<!-- automd:footer -->
© PerryLink · Apache-2.0 · `dsh-ab-stat`
<!-- /automd:footer -->
