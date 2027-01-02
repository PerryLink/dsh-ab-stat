# A/B Stat Engine (dsh-ab-stat)

Deterministic zero-backend A/B testing statistical engine for DeepSeek Harness. Built in pure TypeScript without Python/SciPy dependencies to prevent LLM p-value hallucination and catch Sample Ratio Mismatch (SRM) or peeking inflation before shipping experiments.

## Key Capabilities

- **Pre-check chi-square SRM**: Verifies observed traffic splits against expected ratios and flags SRM before interpreting metrics.
- **MDE & sample-size planning**: Computes required per-group sample size and runtime from baseline rate, MDE, alpha, and statistical power.
- **Exact tests & multiplicity control**: Supports two-proportion z-tests, Welch t-tests, Bonferroni / Benjamini-Hochberg (FDR) adjustments, and O'Brien-Fleming peeking guards.

## Privacy & Boundaries

- All five tools are stateless R0 read-only math calculations with zero network calls or database writes.
- Only aggregated statistics, confidence intervals, and ship/hold verdicts enter the host LLM context.
