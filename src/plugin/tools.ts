import { defineTool } from '@deepseek-ai/dsh-tools'
import {
  adjustMultipleTesting,
  analyzeProportion,
  analyzeWelchContinuous,
  checkSrm,
  computeSampleSize,
  peekingGuard,
} from '../core/stats.js'

function text(value: string): { type: 'text'; text: string }[] {
  return [{ type: 'text', text: value }]
}

export function createTools() {
  const abSrmCheck = defineTool({
    name: 'ab_srm_check',
    description:
      'Run mandatory chi-square Sample Ratio Mismatch (SRM) check before interpreting any A/B experiment results.',
    parameters: {
      observed_counts: { type: 'array', items: { type: 'number' }, required: true, description: 'Observed user counts per variant' },
      expected_ratios: { type: 'array', items: { type: 'number' }, required: true, description: 'Expected traffic split ratios (e.g. [50, 50])' },
      alpha: { type: 'number', description: 'SRM alert threshold (default 0.001)' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          verdict: { type: 'string', required: true },
          chi_square: { type: 'number', required: true },
          p_value: { type: 'number', required: true },
          observed_shares_pct: { type: 'array', items: { type: 'number' }, required: true },
        },
      },
      render: (_args, value) =>
        text(`SRM ${value.verdict}: chi2=${value.chi_square}, p=${value.p_value}, shares=[${value.observed_shares_pct.join('%, ')}%]`),
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const res = checkSrm(args.observed_counts, args.expected_ratios, args.alpha ?? 0.001)
      return {
        verdict: res.verdict,
        chi_square: res.chiSquare,
        p_value: res.pValue,
        observed_shares_pct: res.observedSharesPct,
      }
    },
  })

  const abSampleSize = defineTool({
    name: 'ab_sample_size',
    description:
      'Calculate deterministic per-variant and total sample size required for a given baseline conversion rate and relative MDE.',
    parameters: {
      baseline_rate: { type: 'number', required: true, description: 'Baseline conversion rate (e.g. 0.05 for 5%)' },
      mde_relative: { type: 'number', required: true, description: 'Relative minimum detectable effect (e.g. 0.1 for +10%)' },
      alpha: { type: 'number', description: 'Two-sided significance level (default 0.05)' },
      power: { type: 'number', description: 'Statistical power (default 0.80)' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          per_variant_n: { type: 'number', required: true },
          total_n: { type: 'number', required: true },
          target_rate: { type: 'number', required: true },
        },
      },
      render: (_args, value) =>
        text(`Required sample: ${value.per_variant_n} per variant (${value.total_n} total) to detect target rate ${value.target_rate}.`),
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const res = computeSampleSize({
        baselineRate: args.baseline_rate,
        mdeRelative: args.mde_relative,
        alpha: args.alpha,
        power: args.power,
      })
      return { per_variant_n: res.perVariantN, total_n: res.totalN, target_rate: res.targetRate }
    },
  })

  const abAnalyzeMetrics = defineTool({
    name: 'ab_analyze_metrics',
    description:
      'Run deterministic two-proportion z-test (conversion) or Welch t-test (continuous metric) with 95% confidence interval and ship/hold/rollback verdict.',
    parameters: {
      metric_type: { type: 'string', enum: ['proportion', 'continuous'], required: true, description: 'Metric type' },
      control_n: { type: 'number', required: true, description: 'Control group sample size' },
      treatment_n: { type: 'number', required: true, description: 'Treatment group sample size' },
      control_value: { type: 'number', required: true, description: 'Control conversions (proportion) or mean (continuous)' },
      treatment_value: { type: 'number', required: true, description: 'Treatment conversions (proportion) or mean (continuous)' },
      control_std: { type: 'number', description: 'Control standard deviation (required for continuous)' },
      treatment_std: { type: 'number', description: 'Treatment standard deviation (required for continuous)' },
      alpha: { type: 'number', description: 'Significance level (default 0.05)' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          verdict: { type: 'string', required: true },
          rel_lift_pct: { type: 'number', required: true },
          p_value: { type: 'number', required: true },
          ci95_low: { type: 'number', required: true },
          ci95_high: { type: 'number', required: true },
          significant: { type: 'boolean', required: true },
        },
      },
      render: (_args, value) =>
        text(`Verdict: ${value.verdict} | Rel lift: ${value.rel_lift_pct}% | p=${value.p_value} | 95% CI [${value.ci95_low}, ${value.ci95_high}]`),
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      if (args.metric_type === 'proportion') {
        const res = analyzeProportion({
          controlN: args.control_n,
          controlConv: args.control_value,
          treatmentN: args.treatment_n,
          treatmentConv: args.treatment_value,
          alpha: args.alpha,
        })
        return {
          verdict: res.verdict,
          rel_lift_pct: res.relLiftPct,
          p_value: res.pValue,
          ci95_low: res.ci95[0],
          ci95_high: res.ci95[1],
          significant: res.significant,
        }
      }
      const res = analyzeWelchContinuous({
        controlN: args.control_n,
        controlMean: args.control_value,
        controlStd: args.control_std ?? 1,
        treatmentN: args.treatment_n,
        treatmentMean: args.treatment_value,
        treatmentStd: args.treatment_std ?? 1,
        alpha: args.alpha,
      })
      return {
        verdict: !res.significant ? 'HOLD_NOT_SIGNIFICANT' : res.absLift > 0 ? 'SHIP' : 'REGRESSION_ROLLBACK',
        rel_lift_pct: res.relLiftPct,
        p_value: res.pValue,
        ci95_low: res.ci95[0],
        ci95_high: res.ci95[1],
        significant: res.significant,
      }
    },
  })

  const abMultipleTesting = defineTool({
    name: 'ab_multiple_testing',
    description:
      'Apply Bonferroni or Benjamini-Hochberg (FDR) correction across multiple simultaneous experiment metrics.',
    parameters: {
      tests_json: { type: 'string', required: true, description: 'JSON array of { metric, pValue }' },
      method: { type: 'string', enum: ['bonferroni', 'bh'], description: 'Correction method (default bh)' },
      alpha: { type: 'number', description: 'Target family-wise error / FDR rate (default 0.05)' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          significant_count: { type: 'number', required: true },
          results: { type: 'array', items: { type: 'string' }, required: true },
        },
      },
      render: (_args, value) => text(`Adjusted (${value.significant_count} significant):\n${value.results.join('\n')}`),
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const res = adjustMultipleTesting(JSON.parse(args.tests_json), args.method ?? 'bh', args.alpha ?? 0.05)
      return {
        significant_count: res.filter((r) => r.significant).length,
        results: res.map((r) => `${r.metric}: raw p=${r.rawP} -> adj p=${r.adjustedP} [${r.significant ? 'SIG' : 'NS'}]`),
      }
    },
  })

  const abPeekingGuard = defineTool({
    name: 'ab_peeking_guard',
    description:
      'Check early-stopping peeking risk using O\'Brien-Fleming alpha-spending boundaries at the current sample fraction.',
    parameters: {
      current_n: { type: 'number', required: true, description: 'Samples collected so far' },
      planned_n: { type: 'number', required: true, description: 'Total planned samples' },
      observed_z: { type: 'number', required: true, description: 'Observed test z-statistic' },
      alpha: { type: 'number', description: 'Overall alpha (default 0.05)' },
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          info_fraction: { type: 'number', required: true },
          obf_boundary_z: { type: 'number', required: true },
          peeking_risk: { type: 'string', required: true },
          can_stop_early: { type: 'boolean', required: true },
          guidance: { type: 'string', required: true },
        },
      },
      render: (_args, value) => text(value.guidance),
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      const res = peekingGuard({
        currentN: args.current_n,
        plannedN: args.planned_n,
        observedZ: args.observed_z,
        alpha: args.alpha,
      })
      return {
        info_fraction: res.infoFraction,
        obf_boundary_z: res.obfBoundaryZ,
        peeking_risk: res.peekingRisk,
        can_stop_early: res.canStopEarly,
        guidance: res.guidance,
      }
    },
  })

  return [abSrmCheck, abSampleSize, abAnalyzeMetrics, abMultipleTesting, abPeekingGuard]
}
