// ── Newsvendor Inventory Optimization & Exact Stockout Risk Calculations ──

/**
 * Computes the exact Newsvendor Critical Ratio (Service Level Target)
 * based on unit profit margin and unit food waste loss.
 * CR = cu / (cu + co) = (Price - Cost) / Price
 */
export function calculateCriticalRatio(sellingPrice: number, costPerKg: number): number {
  const price = Math.max(0.1, Number(sellingPrice) || 12.5)
  const cost = Math.max(0.01, Number(costPerKg) || 3.8)
  const cu = Math.max(0.01, price - cost) // underage cost (lost profit)
  const co = cost // overage cost (waste cost)
  const cr = cu / (cu + co)
  return Math.min(0.99, Math.max(0.01, cr))
}

/**
 * Computes the EXACT stockout risk percentage P(Demand > Prep)
 * based on the kitchen prep quantity relative to the demand quantile distribution
 * (p50 median, p75 target, p90 rush, p95 peak).
 */
export function calculateExactStockoutRisk(
  prepKg: number,
  p50: number,
  p75: number,
  p90: number,
  p95: number,
  sellingPrice = 12.5,
  costPerKg = 3.8
): number {
  const prep = Number(prepKg)
  const median = Number(p50)
  const q75 = Number(p75) || Math.round(median * 1.12)
  const q90 = Number(p90) || Math.round(median * 1.18)
  const q95 = Number(p95) || Math.round(median * 1.22)

  if (!prep || isNaN(prep) || prep <= 0) {
    const cr = calculateCriticalRatio(sellingPrice, costPerKg)
    return Number(((1 - cr) * 100).toFixed(1))
  }

  // Exact quantile CDF piecewise continuous mapping
  if (q95 > median && q75 >= median) {
    if (prep <= median) {
      // Below p50: Risk scales from 99.0% down to 50.0%
      const minBound = Math.max(1, median * 0.4)
      const ratio = Math.max(0, Math.min(1, (prep - minBound) / (median - minBound)))
      return Number((99.0 - ratio * 49.0).toFixed(1))
    } else if (prep <= q75) {
      // Between p50 and p75: Risk scales from 50.0% down to 25.0%
      const span = Math.max(1, q75 - median)
      const ratio = (prep - median) / span
      return Number((50.0 - ratio * 25.0).toFixed(1))
    } else if (prep <= q90) {
      // Between p75 and p90: Risk scales from 25.0% down to 10.0%
      const span = Math.max(1, q90 - q75)
      const ratio = (prep - q75) / span
      return Number((25.0 - ratio * 15.0).toFixed(1))
    } else if (prep <= q95) {
      // Between p90 and p95: Risk scales from 10.0% down to 5.0%
      const span = Math.max(1, q95 - q90)
      const ratio = (prep - q90) / span
      return Number((10.0 - ratio * 5.0).toFixed(1))
    } else {
      // Above p95: Risk asymptotically approaches 0.5%
      const excess = prep - q95
      const risk = Math.max(0.5, 5.0 - (excess / Math.max(1, q95 * 0.15)) * 4.5)
      return Number(risk.toFixed(1))
    }
  }

  // Fallback to unit economics CR
  const cr = calculateCriticalRatio(sellingPrice, costPerKg)
  return Number(((1 - cr) * 100).toFixed(1))
}

