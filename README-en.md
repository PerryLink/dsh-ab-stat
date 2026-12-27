# dsh-ab-stat

[简体中文](README.md) | English

> Deterministic A/B testing statistics engine with SRM diagnostics, power/sample-size calculation, Holm/BH corrections, and sequential peeking guards (`perrylink-ab-stat`).

<!-- automd:compat -->
- **DSH Compatibility**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25 || >=26.13.1`
- **Data Flow**: 100% local statistical computation; zero experiment data uploaded
- **License**: Apache-2.0
<!-- /automd:compat -->

## Overview

`dsh-ab-stat` brings rigorous experimentation statistics to DeepSeek Harness without risking LLM mental-math errors. It checks Sample Ratio Mismatch (SRM) before you trust any metric, calculates required sample sizes, runs proportion and continuous-metric hypothesis tests, applies multiple-testing corrections, and guards against premature peeking.

## Quick Start

Install the plugin in DeepSeek Harness:

```bash
dsh plugin add dsh-ab-stat
```

Or configure it in `cordis.patch.yml`:

```yaml
plugins:
  perrylink-ab-stat:
    defaultAlpha: 0.05
    defaultPower: 0.8
```

**First prompt to try**:

> Check whether a 50,200 vs 48,900 traffic split has Sample Ratio Mismatch, then analyze conversion lift across 5 guardrail metrics with Benjamini-Hochberg FDR correction.

## Core Capabilities

- **SRM Diagnostics**: Runs chi-square goodness-of-fit tests to catch traffic-splitting bugs before interpreting lift (`ab_srm_check`).
- **Sample Size & Power Planning**: Computes per-arm sample size and duration for conversion or continuous metrics (`ab_sample_size`).
- **Metric Hypothesis Testing**: Computes lift, confidence intervals, z/t statistics, and p-values deterministically (`ab_analyze_metrics`).
- **Multiple-Testing Correction**: Applies Bonferroni, Holm-Bonferroni, or Benjamini-Hochberg (FDR) adjustments (`ab_multiple_testing`).
- **Sequential Peeking Guard**: Evaluates O'Brien-Fleming / alpha-spending boundaries to prevent early-stopping false positives (`ab_peeking_guard`).

## How It Works

1. Verify traffic integrity first via `ab_srm_check`.
2. Compute exact effect sizes and p-values via `ab_analyze_metrics`.
3. Adjust across multiple metrics (`ab_multiple_testing`) and verify interim stopping thresholds (`ab_peeking_guard`).

## Tools

| Tool | Purpose | Side Effects |
| --- | --- | --- |
| `ab_srm_check` | Run chi-square Sample Ratio Mismatch test on observed vs expected arm counts | Read-only |
| `ab_sample_size` | Calculate required sample size per variant given baseline, MDE, alpha, and power | Read-only |
| `ab_analyze_metrics` | Compute absolute/relative lift, confidence intervals, and p-values | Read-only |
| `ab_multiple_testing` | Apply Bonferroni, Holm, or Benjamini-Hochberg corrections to p-value families | Read-only |
| `ab_peeking_guard` | Evaluate interim alpha-spending boundaries for sequential experiment checks | Read-only |

## Configuration

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `defaultAlpha` | `number` | `0.05` | Default two-sided significance level |
| `defaultPower` | `number` | `0.8` | Default statistical power (`1 - beta`) |

## Security & Privacy Boundaries

- **Pure Local Computation**: All statistical tests execute locally in TypeScript with zero outbound requests.
- **Anti-Hallucination Math**: Every p-value, z-score, and confidence interval is computed deterministically in code.

## Compatibility

Tested against DeepSeek Harness `0.4.0-rc.1`, `@deepseek-ai/cordis` `4.2.x`, and Node.js `24.9+`.

## FAQ

**Why run `ab_srm_check` before `ab_analyze_metrics`?**
If your variant split exhibits SRM (`p < 0.001`), randomization is broken and downstream lift estimates are biased—flagging it first prevents bad ship decisions.

## Ecosystem

Part of the **PerryLink DSH Plugin Ecosystem**. Pairs with `dsh-prd-proto` (pre-launch tracking) and `dsh-bi-canvas` (experiment dashboards).

## Development & License

```bash
pnpm install
pnpm run check
```

Licensed under the **Apache-2.0** License.

<!-- automd:footer -->
