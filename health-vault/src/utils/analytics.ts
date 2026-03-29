import type { HealthData, Period, DailyHRV } from '../types'

export function filterByPeriod(data: HealthData, period: Period): HealthData {
  const cutoff = period === 'all' ? null : getDaysAgo(periodToDays(period))
  if (!cutoff) return data

  const filter = <T extends { date: string }>(arr: T[]): T[] =>
    arr.filter(d => d.date >= cutoff)

  const filtered: HealthData = {
    heartRate: filter(data.heartRate),
    hrv: filter(data.hrv),
    sleep: filter(data.sleep),
    steps: filter(data.steps),
    activity: filter(data.activity),
    bloodOxygen: filter(data.bloodOxygen),
    vo2Max: filter(data.vo2Max),
    totalRecords: data.totalRecords,
    dateRange: data.dateRange,
    parsedAt: data.parsedAt,
  }

  const allDates = new Set([
    ...filtered.heartRate.map(d => d.date),
    ...filtered.hrv.map(d => d.date),
    ...filtered.sleep.map(d => d.date),
    ...filtered.steps.map(d => d.date),
    ...filtered.activity.map(d => d.date),
    ...filtered.bloodOxygen.map(d => d.date),
    ...filtered.vo2Max.map(d => d.date),
  ])
  const sorted = [...allDates].sort()
  if (sorted.length > 0) {
    filtered.dateRange = { start: sorted[0], end: sorted[sorted.length - 1] }
  }
  return filtered
}

function periodToDays(p: Period): number {
  switch (p) { case '7d': return 7; case '30d': return 30; case '90d': return 90; default: return 99999 }
}

function getDaysAgo(days: number): string {
  const d = new Date()
  d.setDate(d.getDate() - days)
  return d.toISOString().slice(0, 10)
}

export function avg(arr: number[]): number {
  if (arr.length === 0) return 0
  return Math.round(arr.reduce((a, b) => a + b, 0) / arr.length)
}

export function computeHealthScore(data: HealthData) {
  const { heartRate, hrv, sleep, steps, activity, bloodOxygen, vo2Max } = data

  let heartScore = 50
  if (heartRate.length > 0) {
    const resting = heartRate.filter(d => d.resting != null)
    if (resting.length > 0) {
      const r = avg(resting.map(d => d.resting!))
      heartScore = r <= 60 ? 90 : r <= 70 ? 80 : r <= 80 ? 65 : 50
    }
  }

  let recoveryScore = 50
  if (hrv.length > 0) {
    const h = avg(hrv.map(d => d.avg))
    recoveryScore = h >= 60 ? 90 : h >= 40 ? 75 : h >= 25 ? 60 : 40
  }

  // Activity score now considers steps + active calories + exercise minutes
  let activityScore = 50
  if (steps.length > 0 || activity.length > 0) {
    let stepsScore = 50
    if (steps.length > 0) {
      const s = avg(steps.map(d => d.steps))
      stepsScore = s >= 10000 ? 90 : s >= 8000 ? 80 : s >= 5000 ? 65 : 45
    }
    let exerciseScore = 50
    if (activity.length > 0) {
      const exMin = avg(activity.map(d => d.exerciseMinutes))
      exerciseScore = exMin >= 30 ? 90 : exMin >= 20 ? 80 : exMin >= 10 ? 65 : 45
    }
    activityScore = activity.length > 0
      ? Math.round(stepsScore * 0.5 + exerciseScore * 0.5)
      : stepsScore
  }

  let sleepScore = 50
  if (sleep.length > 0) {
    const t = avg(sleep.map(d => d.totalHours * 10)) / 10
    const deep = avg(sleep.map(d => d.deepHours * 10)) / 10
    sleepScore = t >= 7 && t <= 9 ? (deep >= 1.5 ? 90 : 80) : t >= 6 ? 65 : 45
  }

  // Cardio fitness score based on VO2Max and Blood Oxygen
  let cardioFitnessScore = 50
  let hasCardioData = false
  if (vo2Max.length > 0) {
    hasCardioData = true
    const v = vo2Max[vo2Max.length - 1].value // most recent
    cardioFitnessScore = v >= 45 ? 95 : v >= 40 ? 85 : v >= 35 ? 75 : v >= 30 ? 60 : 45
  }
  if (bloodOxygen.length > 0) {
    hasCardioData = true
    const bo = avg(bloodOxygen.map(d => d.avg * 10)) / 10
    const boScore = bo >= 97 ? 90 : bo >= 95 ? 80 : bo >= 93 ? 60 : 40
    cardioFitnessScore = vo2Max.length > 0
      ? Math.round(cardioFitnessScore * 0.7 + boScore * 0.3)
      : boScore
  }

  // Adjust weights based on available data
  let overall: number
  if (hasCardioData) {
    // 5 components: heart 25%, recovery 20%, activity 20%, sleep 20%, cardio fitness 15%
    overall = Math.round(
      heartScore * 0.25 + recoveryScore * 0.20 + activityScore * 0.20 +
      sleepScore * 0.20 + cardioFitnessScore * 0.15
    )
  } else {
    overall = Math.round(heartScore * 0.3 + recoveryScore * 0.25 + activityScore * 0.2 + sleepScore * 0.25)
  }

  return {
    heart: heartScore,
    recovery: recoveryScore,
    activity: activityScore,
    sleep: sleepScore,
    cardioFitness: cardioFitnessScore,
    hasCardioData,
    overall,
  }
}

export function getHRVInsight(hrvData: DailyHRV[]): string {
  if (hrvData.length < 3) return 'Insufficient HRV data for meaningful analysis.'

  const recent = hrvData.slice(-7)
  const older = hrvData.slice(-14, -7)
  const avgRecent = avg(recent.map(d => d.avg))
  const avgOlder = older.length > 0 ? avg(older.map(d => d.avg)) : avgRecent

  if (avgRecent >= 50) return 'Your HRV level is good, indicating healthy autonomic nervous system function.'
  if (avgRecent >= 30) return 'Your HRV is within normal range.'
  if (avgRecent < 25) return 'Your HRV is recently low, possibly related to stress, fatigue, or insufficient sleep.'
  if (avgRecent < avgOlder - 5) return 'HRV shows a declining trend. Consider focusing on rest and recovery.'
  if (avgRecent > avgOlder + 5) return "HRV is trending up! Your body's recovery capacity is improving."
  return 'Your HRV is within normal range.'
}
