import { getLatestRates } from '@/lib/rates'

export type Entry = {
  amount: number
  currency: string
  date?: string
  recurring_interval?: 'daily' | 'monthly' | 'yearly'
}

export type FlowTotals = {
  daily: number
  monthly: number
  yearly: number
}

export function convertAmount(
  amount: number,
  fromCurrency: string,
  toCurrency: string,
  rates: Record<string, number>
): number {
  if (fromCurrency === toCurrency) return amount

  const fromRate = rates[fromCurrency]
  const toRate = rates[toCurrency]

  if (!fromRate || !toRate) {
    console.warn(`Missing rate for ${fromCurrency} or ${toCurrency}`, { fromRate, toRate, rates })
    return NaN
  }

  const converted = (amount / fromRate) * toRate
  return isNaN(converted) ? 0 : converted
}

export function calculateFlows(
  entries: Entry[],
  masterCurrency: string,
  rates: Record<string, number>
): FlowTotals {
  const safeRates = { ...rates, [masterCurrency]: 1 }

  const hasRecurring = entries.some((e) => !!e.recurring_interval)
  if (entries.length < 2 && !hasRecurring) {
    return { daily: 0, monthly: 0, yearly: 0 }
  }

  const normalized = entries
    .map((e) => ({
      ...e,
      amount: convertAmount(e.amount, e.currency, masterCurrency, safeRates),
    }))
    .filter((e) => !isNaN(e.amount))

  if (normalized.length === 0) return { daily: 0, monthly: 0, yearly: 0 }

  let daily = 0
  let monthly = 0
  let yearly = 0
  const dateTotals: Record<string, number> = {}

  for (const e of normalized) {
    const interval = e.recurring_interval?.toLowerCase().trim()
    switch (interval) {
      case 'daily':
        daily += e.amount
        monthly += e.amount * 30
        yearly += e.amount * 365
        break
      case 'monthly':
        monthly += e.amount
        daily += e.amount / 30
        yearly += e.amount * 12
        break
      case 'yearly':
        yearly += e.amount
        monthly += e.amount / 12
        daily += e.amount / 365
        break
      default:
        const date = e.date || 'unknown'
        dateTotals[date] = (dateTotals[date] || 0) + e.amount
        break
    }
  }

  const nonRecValues = Object.values(dateTotals)
  const nonRecDates = Object.keys(dateTotals)
  if (nonRecValues.length > 0) {
    const total = nonRecValues.reduce((a, b) => a + b, 0)

    // figure out time span
    const parsedDates = nonRecDates.map((d) => new Date(d)).filter((d) => !isNaN(d.getTime()))
    const minDate = new Date(Math.min(...parsedDates.map((d) => d.getTime())))
    const maxDate = new Date(Math.max(...parsedDates.map((d) => d.getTime())))
    const daysBetween = Math.max(1, (maxDate.getTime() - minDate.getTime()) / (1000 * 60 * 60 * 24))

    // true daily / monthly / yearly based on real span
    const avgDaily = total / daysBetween
    const avgMonthly = avgDaily * 30
    const avgYearly = avgDaily * 365

    daily += avgDaily
    monthly += avgMonthly
    yearly += avgYearly
  }

  return { daily, monthly, yearly }
}

export function aggregateTotals(flows: FlowTotals[]): FlowTotals {
  return flows.reduce(
    (acc, f) => ({
      daily: acc.daily + f.daily,
      monthly: acc.monthly + f.monthly,
      yearly: acc.yearly + f.yearly,
    }),
    { daily: 0, monthly: 0, yearly: 0 }
  )
}

export async function getFlowTotals(
  entries: Entry[],
  masterCurrency: string
): Promise<FlowTotals> {
  const rates = await getLatestRates()
  return calculateFlows(entries, masterCurrency, rates)
}
