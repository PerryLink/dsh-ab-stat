# dsh-ab-stat

[简体中文](README.md) | **English** | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

**Deterministic zero-backend A/B testing statistical engine for DeepSeek Harness: chi-square SRM check, MDE/sample-size planning, two-proportion z-test, Welch t-test, Bonferroni/BH FDR correction, and O'Brien-Fleming peeking guard in pure TypeScript.**

> Compatibility: DSH `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode) · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · Zero native deps · See [Market Detail (EN)](docs/MARKET-en.md) / [市场详情（中文）](docs/MARKET-zh.md)

## Quick Start

1. Install the plugin in your DSH workspace:

```bash
dsh plugin --profile <name> add dsh-ab-stat
```

2. Verify `perrylink-ab-stat` is mounted in your profile:

```powershell
dsh --profile <name> --dump-config | Select-String 'perrylink-ab-stat'
```

Try in chat: `Check this 50/50 split test (control 50,120 with 2,506 conversions; treatment 48,890 with 2,542 conversions) for SRM, compute the two-proportion z-test p-value and 95% CI, and give a ship/hold verdict.`

## Core Capabilities

- **Pre-check chi-square SRM**: Detects traffic-split mismatches before evaluating lift so broken randomization never ships false wins.
- **MDE & sample-size calculation**: Computes per-group sample sizes and expected duration from baseline rate, MDE, alpha, and power.
- **Exact hypothesis testing**: Supports conversion rates (two-proportion z-test) and continuous metrics (Welch t-test) with relative/absolute lift, p-value, and confidence intervals.
- **Multiplicity & peeking guards**: Provides Bonferroni / Benjamini-Hochberg (FDR) corrections and O'Brien-Fleming peeking risk warnings.

## Commands & Tools

Registers five stateless R0 tools with no standalone Web UI:

| Tool | Risk / Access | Purpose |
| --- | --- | --- |
| `ab_srm_check` | R0 (read-only) | Run chi-square Sample Ratio Mismatch check across variant counts |
| `ab_sample_size` | R0 (read-only) | Calculate required sample size and runtime from baseline, MDE, alpha, and power |
| `ab_analyze_metrics` | R0 (read-only) | Compute lift, p-value, and confidence intervals via two-proportion z-test or Welch t-test |
| `ab_multiple_testing` | R0 (read-only) | Apply Bonferroni and Benjamini-Hochberg (FDR) corrections across multiple p-values |
| `ab_peeking_guard` | R0 (read-only) | Evaluate Type-I error inflation from interim peeking and provide ship/hold guidance |

## Configuration

No extra config keys are required; `cordis.patch.yml` mounts the plugin automatically (Cordis ID: `perrylink-ab-stat`):

```yaml
- insert:
    - id: perrylink-ab-stat
      name: 'dsh-ab-stat'
```

## Security Boundaries & Limitations

- **Two-axis privacy boundary**: Pure local math engine with zero network calls and zero database I/O (`Plugin Local-Only`); aggregated metrics and verdicts enter the host LLM context (`Egress: Unknown (Host-Managed)`).
- **Small-sample note**: For very small samples (e.g., group size under 30 and conversions under 5), prefer an exact Fisher test; the tool flags small-sample warnings automatically.
- **Ecosystem**: Pairs with `dsh-sqlbox`, `dsh-bi-canvas`, and `dsh-prd-proto`.

## Development & License

```bash
pnpm install
pnpm run check
```

Licensed under [Apache-2.0](LICENSE).
