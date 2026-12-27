/**
 * Pure TypeScript deterministic A/B testing statistics engine.
 * Zero external math dependencies, zero LLM p-value hallucination.
 */

export function erfcApprox(x: number): number {
  const z = Math.abs(x)
  const t = 1 / (1 + 0.5 * z)
  const ans =
    t *
    Math.exp(
      -z * z -
        1.26551223 +
        t *
          (1.00002368 +
            t *
              (0.37409196 +
                t *
                  (0.09678418 +
                    t *
                      (-0.18628806 +
                        t *
                          (0.27886807 +
                            t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))),
    )
  return x >= 0 ? ans : 2 - ans
}

export function normalCdf(z: number): number {
  return 0.5 * erfcApprox(-z / Math.SQRT2)
}

export function twoSidedNormalPValue(z: number): number {
  return Math.min(1, Math.max(0, erfcApprox(Math.abs(z) / Math.SQRT2)))
}

/** Acklam rational approximation for inverse standard normal CDF. */
export function normalInv(p: number): number {
  if (p <= 0 || p >= 1) throw new Error(`Probability p must be in (0,1), got ${p}`)
  const a = [-3.969683028665376e1, 2.209460984245205e2, -2.759285104469687e2, 1.38357751867269e2, -3.066479806614716e1, 2.506628277459239]
  const b = [-5.447609879822406e1, 1.615858368580409e2, -1.556989798598866e2, 6.680131188771972e1, -1.328068155288572e1]
  const c = [-7.784894002430293e-3, -3.223964580411365e-1, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783]
  const d = [7.784695709041462e-3, 3.224671290700398e-1, 2.445134137142996, 3.754408661907416]
  const pLow = 0.02425
  const pHigh = 1 - pLow
  if (p < pLow) {
    const q = Math.sqrt(-2 * Math.log(p))
    return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1)
  }
  if (p <= pHigh) {
    const q = p - 0.5
    const r = q * q
    return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1)
  }
  const q = Math.sqrt(-2 * Math.log(1 - p))
  return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1)
}

/** Chi-square survival function P(X >= chi2) for df >= 1. */
export function chiSquarePValue(chi2: number, df: number): number {
  if (chi2 <= 0) return 1
  if (df === 1) return erfcApprox(Math.sqrt(chi2 / 2))
  if (df === 2) return Math.exp(-chi2 / 2)
  // Wilson-Hilferty cube-root normal approximation (high accuracy for df >= 3)
  const z = (Math.cbrt(chi2 / df) - (1 - 2 / (9 * df))) / Math.sqrt(2 / (9 * df))
  return 1 - normalCdf(z)
}

export function checkSrm(observed: number[], expectedRatios: number[], alpha = 0.001): {
  chiSquare: number
  df: number
  pValue: number
  srmDetected: boolean
  verdict: 'BLOCK_SRM' | 'PASS'
  observedSharesPct: number[]
} {
  if (observed.length < 2 || observed.length !== expectedRatios.length) {
    throw new Error('observed and expectedRatios must have identical length >= 2.')
  }
  const totalObs = observed.reduce((a, b) => a + b, 0)
  const totalRatio = expectedRatios.reduce((a, b) => a + b, 0)
  if (totalObs <= 0 || totalRatio <= 0) throw new Error('Counts and expected ratios must be positive.')

  let chiSquare = 0
  for (let i = 0; i < observed.length; i += 1) {
    const expected = totalObs * (expectedRatios[i] / totalRatio)
    chiSquare += ((observed[i] - expected) ** 2) / expected
  }
  const df = observed.length - 1
  const pValue = chiSquarePValue(chiSquare, df)
  const srmDetected = pValue < alpha
  return {
    chiSquare: Number(chiSquare.toFixed(4)),
    df,
    pValue: Number(pValue.toExponential(4)),
    srmDetected,
    verdict: srmDetected ? 'BLOCK_SRM' : 'PASS',
    observedSharesPct: observed.map((v) => Number(((v / totalObs) * 100).toFixed(2))),
  }
}

export function computeSampleSize(params: {
  baselineRate: number
  mdeRelative: number
  alpha?: number
  power?: number
}): {
  perVariantN: number
  totalN: number
  targetRate: number
  alpha: number
  power: number
} {
  const alpha = params.alpha ?? 0.05
  const power = params.power ?? 0.8
  const p1 = params.baselineRate
  const p2 = p1 * (1 + params.mdeRelative)
  if (p1 <= 0 || p1 >= 1 || p2 <= 0 || p2 >= 1 || p1 === p2) {
    throw new Error('Invalid baselineRate or mdeRelative.')
  }
  const zAlpha = normalInv(1 - alpha / 2)
  const zBeta = normalInv(power)
  const pBar = (p1 + p2) / 2
  const num = (zAlpha * Math.sqrt(2 * pBar * (1 - pBar)) + zBeta * Math.sqrt(p1 * (1 - p1) + p2 * (1 - p2))) ** 2
  const perVariantN = Math.ceil(num / ((p2 - p1) ** 2))
  return {
    perVariantN,
    totalN: perVariantN * 2,
    targetRate: Number(p2.toFixed(6)),
    alpha,
    power,
  }
}

export function analyzeProportion(params: {
  controlN: number
  controlConv: number
  treatmentN: number
  treatmentConv: number
  alpha?: number
}): {
  controlRate: number
  treatmentRate: number
  absLift: number
  relLiftPct: number
  zScore: number
  pValue: number
  ci95: [number, number]
  significant: boolean
  verdict: 'SHIP' | 'HOLD_NOT_SIGNIFICANT' | 'REGRESSION_ROLLBACK'
} {
  const alpha = params.alpha ?? 0.05
  const p1 = params.controlConv / params.controlN
  const p2 = params.treatmentConv / params.treatmentN
  const pPool = (params.controlConv + params.treatmentConv) / (params.controlN + params.treatmentN)
  const sePool = Math.sqrt(pPool * (1 - pPool) * (1 / params.controlN + 1 / params.treatmentN))
  const zScore = sePool > 0 ? (p2 - p1) / sePool : 0
  const pValue = twoSidedNormalPValue(zScore)

  const seUnpooled = Math.sqrt((p1 * (1 - p1)) / params.controlN + (p2 * (1 - p2)) / params.treatmentN)
  const zCrit = normalInv(1 - alpha / 2)
  const absLift = p2 - p1
  const ci95: [number, number] = [
    Number((absLift - zCrit * seUnpooled).toFixed(6)),
    Number((absLift + zCrit * seUnpooled).toFixed(6)),
  ]
  const significant = pValue < alpha
  const verdict = !significant ? 'HOLD_NOT_SIGNIFICANT' : absLift > 0 ? 'SHIP' : 'REGRESSION_ROLLBACK'

  return {
    controlRate: Number(p1.toFixed(6)),
    treatmentRate: Number(p2.toFixed(6)),
    absLift: Number(absLift.toFixed(6)),
    relLiftPct: p1 > 0 ? Number(((absLift / p1) * 100).toFixed(2)) : 0,
    zScore: Number(zScore.toFixed(4)),
    pValue: Number(pValue.toExponential(4)),
    ci95,
    significant,
    verdict,
  }
}

export function analyzeWelchContinuous(params: {
  controlN: number
  controlMean: number
  controlStd: number
  treatmentN: number
  treatmentMean: number
  treatmentStd: number
  alpha?: number
}): {
  absLift: number
  relLiftPct: number
  tScore: number
  welchDf: number
  pValue: number
  ci95: [number, number]
  significant: boolean
} {
  const alpha = params.alpha ?? 0.05
  const v1 = (params.controlStd ** 2) / params.controlN
  const v2 = (params.treatmentStd ** 2) / params.treatmentN
  const se = Math.sqrt(v1 + v2)
  const diff = params.treatmentMean - params.controlMean
  const tScore = se > 0 ? diff / se : 0
  const welchDf =
    se > 0 ? ((v1 + v2) ** 2) / ((v1 ** 2) / Math.max(1, params.controlN - 1) + (v2 ** 2) / Math.max(1, params.treatmentN - 1)) : 1
  const pValue = twoSidedNormalPValue(tScore)
  const zCrit = normalInv(1 - alpha / 2)
  return {
    absLift: Number(diff.toFixed(6)),
    relLiftPct: params.controlMean !== 0 ? Number(((diff / params.controlMean) * 100).toFixed(2)) : 0,
    tScore: Number(tScore.toFixed(4)),
    welchDf: Number(welchDf.toFixed(1)),
    pValue: Number(pValue.toExponential(4)),
    ci95: [Number((diff - zCrit * se).toFixed(6)), Number((diff + zCrit * se).toFixed(6))],
    significant: pValue < alpha,
  }
}

export function adjustMultipleTesting(
  tests: Array<{ metric: string; pValue: number }>,
  method: 'bonferroni' | 'bh' = 'bh',
  alpha = 0.05,
): Array<{ metric: string; rawP: number; adjustedP: number; significant: boolean }> {
  const m = tests.length
  if (m === 0) return []
  if (method === 'bonferroni') {
    return tests.map((t) => {
      const adj = Math.min(1, t.pValue * m)
      return { metric: t.metric, rawP: t.pValue, adjustedP: Number(adj.toExponential(4)), significant: adj < alpha }
    })
  }
  const indexed = tests.map((t, idx) => ({ ...t, idx })).sort((a, b) => a.pValue - b.pValue)
  const adjArr = new Array<number>(m)
  let runningMin = 1
  for (let i = m - 1; i >= 0; i -= 1) {
    const rank = i + 1
    runningMin = Math.min(runningMin, (indexed[i].pValue * m) / rank)
    adjArr[indexed[i].idx] = Math.min(1, runningMin)
  }
  return tests.map((t, idx) => ({
    metric: t.metric,
    rawP: t.pValue,
    adjustedP: Number(adjArr[idx].toExponential(4)),
    significant: adjArr[idx] < alpha,
  }))
}

export function peekingGuard(params: {
  currentN: number
  plannedN: number
  observedZ: number
  alpha?: number
}): {
  infoFraction: number
  obfBoundaryZ: number
  effectiveAlpha: number
  peekingRisk: 'HIGH' | 'LOW'
  canStopEarly: boolean
  guidance: string
} {
  const alpha = params.alpha ?? 0.05
  const t = Math.max(0.01, Math.min(1, params.currentN / Math.max(1, params.plannedN)))
  const zFinal = normalInv(1 - alpha / 2)
  // O'Brien-Fleming spending boundary: z(t) = z_alpha/2 / sqrt(t)
  const obfBoundaryZ = zFinal / Math.sqrt(t)
  const effectiveAlpha = twoSidedNormalPValue(obfBoundaryZ)
  const canStopEarly = Math.abs(params.observedZ) >= obfBoundaryZ
  const peekingRisk = t < 0.8 && !canStopEarly ? 'HIGH' : 'LOW'
  const guidance = canStopEarly
    ? `Observed |z|=${Math.abs(params.observedZ).toFixed(2)} crosses O'Brien-Fleming boundary ${obfBoundaryZ.toFixed(2)} at ${(t * 100).toFixed(0)}% sample; early stopping is statistically controlled.`
    : `Only ${(t * 100).toFixed(0)}% of planned sample collected. Do NOT stop early at naive p<0.05; wait for full sample or require |z| >= ${obfBoundaryZ.toFixed(2)} (p <= ${effectiveAlpha.toExponential(2)}).`
  return {
    infoFraction: Number(t.toFixed(3)),
    obfBoundaryZ: Number(obfBoundaryZ.toFixed(3)),
    effectiveAlpha: Number(effectiveAlpha.toExponential(3)),
    peekingRisk,
    canStopEarly,
    guidance,
  }
}
