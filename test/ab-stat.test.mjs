import test from 'node:test'
import assert from 'node:assert/strict'
import {
  adjustMultipleTesting,
  analyzeProportion,
  checkSrm,
  computeSampleSize,
  peekingGuard,
} from '../lib/core/stats.js'

test('dsh-ab-stat: SRM, sample size, z-test, BH FDR & peeking guard', () => {
  const srmBad = checkSrm([5400, 4600], [50, 50])
  assert.equal(srmBad.verdict, 'BLOCK_SRM')

  const srmOk = checkSrm([5012, 4988], [50, 50])
  assert.equal(srmOk.verdict, 'PASS')

  const ss = computeSampleSize({ baselineRate: 0.05, mdeRelative: 0.1 })
  assert.ok(ss.perVariantN > 28000 && ss.perVariantN < 34000)

  const prop = analyzeProportion({ controlN: 10000, controlConv: 500, treatmentN: 10000, treatmentConv: 580 })
  assert.equal(prop.verdict, 'SHIP')
  assert.equal(prop.significant, true)

  const bh = adjustMultipleTesting(
    [
      { metric: 'ctr', pValue: 0.008 },
      { metric: 'aov', pValue: 0.04 },
      { metric: 'ret', pValue: 0.6 },
    ],
    'bh',
  )
  assert.equal(bh[0].significant, true)
  assert.equal(bh[2].significant, false)

  const peek = peekingGuard({ currentN: 2500, plannedN: 10000, observedZ: 2.1 })
  assert.equal(peek.canStopEarly, false)
  assert.equal(peek.peekingRisk, 'HIGH')
})
