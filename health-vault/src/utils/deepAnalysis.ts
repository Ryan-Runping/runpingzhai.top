import type { HealthData, DailyHeartRate, DailyHRV, DailySleep, DailySteps, DailyActivity, DailyBloodOxygen, DailyVO2Max } from '../types'
import { avg } from './analytics'

// ========== Health Risk Assessment ==========

export type RiskLevel = 'high' | 'moderate' | 'low'

export interface RiskItem {
  id: string
  level: RiskLevel
  factors: string[]   // i18n keys for contributing factor descriptions
}

/**
 * Evaluate 6 potential health risks based on cross-indicator correlation analysis.
 * Returns only risks that have at least moderate evidence.
 */
export function assessHealthRisks(data: HealthData): RiskItem[] {
  const risks: RiskItem[] = []

  // 1. Cardiac rhythm abnormality risk
  const arrhythmiaRisk = assessArrhythmiaRisk(data.heartRate)
  if (arrhythmiaRisk) risks.push(arrhythmiaRisk)

  // 2. Cardiovascular risk
  const cvRisk = assessCardiovascularRisk(data.heartRate, data.steps)
  if (cvRisk) risks.push(cvRisk)

  // 3. Autonomic nervous system dysfunction
  const ansRisk = assessAutonomicRisk(data.hrv, data.heartRate)
  if (ansRisk) risks.push(ansRisk)

  // 4. Sleep disorder risk
  const sleepRisk = assessSleepDisorderRisk(data.sleep)
  if (sleepRisk) risks.push(sleepRisk)

  // 5. Overtraining / fatigue risk (cross-indicator)
  const fatigueRisk = assessFatigueRisk(data.heartRate, data.hrv, data.sleep)
  if (fatigueRisk) risks.push(fatigueRisk)

  // 6. Sedentary lifestyle risk
  const sedentaryRisk = assessSedentaryRisk(data.steps, data.activity)
  if (sedentaryRisk) risks.push(sedentaryRisk)

  // 7. Respiratory / Blood Oxygen risk
  const respiratoryRisk = assessRespiratoryRisk(data.bloodOxygen)
  if (respiratoryRisk) risks.push(respiratoryRisk)

  // 8. Low cardio fitness risk (VO2Max)
  const cardioFitnessRisk = assessCardioFitnessRisk(data.vo2Max)
  if (cardioFitnessRisk) risks.push(cardioFitnessRisk)

  // Sort: high -> moderate -> low
  const order: Record<RiskLevel, number> = { high: 0, moderate: 1, low: 2 }
  risks.sort((a, b) => order[a.level] - order[b.level])

  return risks
}

function assessArrhythmiaRisk(hr: DailyHeartRate[]): RiskItem | null {
  if (hr.length < 3) return null
  const factors: string[] = []

  // Check resting HR too high
  const resting = hr.filter(d => d.resting != null)
  if (resting.length > 0) {
    const avgResting = avg(resting.map(d => d.resting!))
    if (avgResting > 100) factors.push('risk.arrhythmia.resting_very_high')
    else if (avgResting > 85) factors.push('risk.arrhythmia.resting_high')
  }

  // Check extreme HR range (max - min > 100)
  const ranges = hr.filter(d => d.max > 0 && d.min > 0).map(d => d.max - d.min)
  if (ranges.length > 0) {
    const avgRange = avg(ranges)
    if (avgRange > 100) factors.push('risk.arrhythmia.extreme_range')
  }

  // Check HR variability day-to-day (resting HR std)
  if (resting.length >= 7) {
    const vals = resting.map(d => d.resting!)
    const std = calcStd(vals)
    if (std > 10) factors.push('risk.arrhythmia.unstable_resting')
  }

  if (factors.length === 0) return null
  return { id: 'arrhythmia', level: factors.length >= 2 ? 'high' : 'moderate', factors }
}

function assessCardiovascularRisk(hr: DailyHeartRate[], steps: DailySteps[]): RiskItem | null {
  if (hr.length < 3) return null
  const factors: string[] = []

  const resting = hr.filter(d => d.resting != null)
  if (resting.length > 0) {
    const avgResting = avg(resting.map(d => d.resting!))
    if (avgResting > 80) factors.push('risk.cv.high_resting')
  }

  // Low activity + high resting HR combo
  if (steps.length > 0) {
    const avgSteps = avg(steps.map(d => d.steps))
    if (avgSteps < 4000) factors.push('risk.cv.low_activity')
  }

  // Resting HR trending up
  if (resting.length >= 14) {
    const firstHalf = resting.slice(0, Math.floor(resting.length / 2))
    const secondHalf = resting.slice(Math.floor(resting.length / 2))
    const avgFirst = avg(firstHalf.map(d => d.resting!))
    const avgSecond = avg(secondHalf.map(d => d.resting!))
    if (avgSecond - avgFirst > 5) factors.push('risk.cv.resting_trending_up')
  }

  if (factors.length === 0) return null
  return { id: 'cardiovascular', level: factors.length >= 2 ? 'high' : 'moderate', factors }
}

function assessAutonomicRisk(hrv: DailyHRV[], hr: DailyHeartRate[]): RiskItem | null {
  if (hrv.length < 3) return null
  const factors: string[] = []

  const avgHRV = avg(hrv.map(d => d.avg))
  if (avgHRV < 20) factors.push('risk.ans.very_low_hrv')
  else if (avgHRV < 30) factors.push('risk.ans.low_hrv')

  // HRV declining trend
  if (hrv.length >= 14) {
    const recent = hrv.slice(-7)
    const older = hrv.slice(-14, -7)
    const avgRecent = avg(recent.map(d => d.avg))
    const avgOlder = avg(older.map(d => d.avg))
    if (avgOlder - avgRecent > 8) factors.push('risk.ans.hrv_declining')
  }

  // Low HRV + high resting HR combo
  const resting = hr.filter(d => d.resting != null)
  if (resting.length > 0 && avgHRV < 35) {
    const avgResting = avg(resting.map(d => d.resting!))
    if (avgResting > 75) factors.push('risk.ans.hrv_hr_combo')
  }

  if (factors.length === 0) return null
  return { id: 'autonomic', level: factors.length >= 2 ? 'high' : 'moderate', factors }
}

function assessSleepDisorderRisk(sleep: DailySleep[]): RiskItem | null {
  if (sleep.length < 5) return null
  const factors: string[] = []

  // Average sleep < 6 hours
  const avgSleep = avg(sleep.map(d => d.totalHours * 10)) / 10
  if (avgSleep < 5.5) factors.push('risk.sleep.very_short')
  else if (avgSleep < 6) factors.push('risk.sleep.short')

  // Deep sleep ratio too low (< 10%)
  const deepRatio = sleep.map(d => d.totalHours > 0 ? d.deepHours / d.totalHours : 0)
  const avgDeepRatio = deepRatio.reduce((a, b) => a + b, 0) / deepRatio.length
  if (avgDeepRatio < 0.08) factors.push('risk.sleep.very_low_deep')
  else if (avgDeepRatio < 0.12) factors.push('risk.sleep.low_deep')

  // Bedtime irregularity (std of bedtime > 60 min)
  const bedtimes = sleep.filter(d => d.bedtime).map(d => bedtimeToMinutes(d.bedtime!))
  if (bedtimes.length >= 7) {
    const std = calcStd(bedtimes)
    if (std > 90) factors.push('risk.sleep.very_irregular')
    else if (std > 60) factors.push('risk.sleep.irregular')
  }

  // Very short sleep multiple days
  const shortDays = sleep.filter(d => d.totalHours < 5).length
  if (shortDays >= 3) factors.push('risk.sleep.frequent_short')

  if (factors.length === 0) return null
  return { id: 'sleep_disorder', level: factors.length >= 2 ? 'high' : 'moderate', factors }
}

function assessFatigueRisk(hr: DailyHeartRate[], hrv: DailyHRV[], sleep: DailySleep[]): RiskItem | null {
  const factors: string[] = []

  // Cross-indicator: resting HR up + HRV down + sleep down (all in recent 7d vs prev 7d)
  let restingUp = false, hrvDown = false, sleepDown = false

  if (hr.length >= 14) {
    const resting = hr.filter(d => d.resting != null)
    if (resting.length >= 14) {
      const recent = avg(resting.slice(-7).map(d => d.resting!))
      const older = avg(resting.slice(-14, -7).map(d => d.resting!))
      if (recent - older > 3) { restingUp = true; factors.push('risk.fatigue.resting_up') }
    }
  }

  if (hrv.length >= 14) {
    const recent = avg(hrv.slice(-7).map(d => d.avg))
    const older = avg(hrv.slice(-14, -7).map(d => d.avg))
    if (older - recent > 5) { hrvDown = true; factors.push('risk.fatigue.hrv_down') }
  }

  if (sleep.length >= 14) {
    const recent = avg(sleep.slice(-7).map(d => d.totalHours * 10)) / 10
    const older = avg(sleep.slice(-14, -7).map(d => d.totalHours * 10)) / 10
    if (older - recent > 0.5) { sleepDown = true; factors.push('risk.fatigue.sleep_down') }
  }

  if (factors.length === 0) return null

  // Triple combo = definite high risk
  const tripleCombo = restingUp && hrvDown && sleepDown
  return { id: 'fatigue', level: tripleCombo ? 'high' : (factors.length >= 2 ? 'high' : 'moderate'), factors }
}

function assessSedentaryRisk(steps: DailySteps[], activity: DailyActivity[]): RiskItem | null {
  if (steps.length < 5 && activity.length < 5) return null
  const factors: string[] = []

  if (steps.length >= 5) {
    const avgSteps = avg(steps.map(d => d.steps))
    if (avgSteps < 3000) factors.push('risk.sedentary.very_low')
    else if (avgSteps < 5000) factors.push('risk.sedentary.low')

    // Count days below 3000
    const lowDays = steps.filter(d => d.steps < 3000).length
    const ratio = lowDays / steps.length
    if (ratio > 0.5) factors.push('risk.sedentary.frequent_low')

    // Steps declining
    if (steps.length >= 14) {
      const recent = avg(steps.slice(-7).map(d => d.steps))
      const older = avg(steps.slice(-14, -7).map(d => d.steps))
      if (older - recent > 2000) factors.push('risk.sedentary.declining')
    }
  }

  // Check exercise minutes from activity data
  if (activity.length >= 5) {
    const avgExercise = avg(activity.map(d => d.exerciseMinutes))
    if (avgExercise < 10) factors.push('risk.sedentary.low_exercise')
  }

  if (factors.length === 0) return null
  return { id: 'sedentary', level: factors.length >= 2 ? 'high' : 'moderate', factors }
}

function assessRespiratoryRisk(bloodOxygen: DailyBloodOxygen[]): RiskItem | null {
  if (bloodOxygen.length < 3) return null
  const factors: string[] = []

  const avgSpO2 = avg(bloodOxygen.map(d => d.avg * 10)) / 10
  if (avgSpO2 < 93) factors.push('risk.respiratory.very_low_spo2')
  else if (avgSpO2 < 95) factors.push('risk.respiratory.low_spo2')

  // Check for frequent low readings
  const lowDays = bloodOxygen.filter(d => d.min < 92).length
  if (lowDays >= 3) factors.push('risk.respiratory.frequent_low')

  // Declining trend
  if (bloodOxygen.length >= 14) {
    const recent = avg(bloodOxygen.slice(-7).map(d => d.avg * 10)) / 10
    const older = avg(bloodOxygen.slice(-14, -7).map(d => d.avg * 10)) / 10
    if (older - recent > 1) factors.push('risk.respiratory.declining')
  }

  if (factors.length === 0) return null
  return { id: 'respiratory', level: factors.length >= 2 ? 'high' : 'moderate', factors }
}

function assessCardioFitnessRisk(vo2Max: DailyVO2Max[]): RiskItem | null {
  if (vo2Max.length < 2) return null
  const factors: string[] = []

  const latestVO2 = vo2Max[vo2Max.length - 1].value
  if (latestVO2 < 25) factors.push('risk.cardio_fitness.very_low')
  else if (latestVO2 < 30) factors.push('risk.cardio_fitness.low')

  // VO2Max declining trend
  if (vo2Max.length >= 4) {
    const recent = vo2Max.slice(-2).map(d => d.value)
    const older = vo2Max.slice(-4, -2).map(d => d.value)
    const avgRecent = recent.reduce((a, b) => a + b, 0) / recent.length
    const avgOlder = older.reduce((a, b) => a + b, 0) / older.length
    if (avgOlder - avgRecent > 2) factors.push('risk.cardio_fitness.declining')
  }

  if (factors.length === 0) return null
  return { id: 'cardio_fitness', level: factors.length >= 2 ? 'high' : 'moderate', factors }
}

// ========== Top 3 Improvements ==========

export interface ImprovementItem {
  id: string
  priority: number       // lower = more urgent
  currentValue: string
  targetValue: string
  suggestion: string     // i18n key
}

export function getTopImprovements(data: HealthData): ImprovementItem[] {
  const candidates: ImprovementItem[] = []

  // 1. Sleep regularity
  const bedtimes = data.sleep.filter(d => d.bedtime).map(d => bedtimeToMinutes(d.bedtime!))
  if (bedtimes.length >= 5) {
    const std = calcStd(bedtimes)
    if (std > 45) {
      candidates.push({
        id: 'sleep_regularity',
        priority: std > 90 ? 1 : (std > 60 ? 2 : 3),
        currentValue: `±${Math.round(std)}min`,
        targetValue: '±30min',
        suggestion: 'improve.sleep_regularity',
      })
    }
  }

  // 2. Deep sleep ratio
  if (data.sleep.length >= 5) {
    const deepRatios = data.sleep.map(d => d.totalHours > 0 ? (d.deepHours / d.totalHours) * 100 : 0)
    const avgDeepRatio = deepRatios.reduce((a, b) => a + b, 0) / deepRatios.length
    if (avgDeepRatio < 18) {
      candidates.push({
        id: 'deep_sleep',
        priority: avgDeepRatio < 10 ? 1 : (avgDeepRatio < 15 ? 2 : 3),
        currentValue: `${avgDeepRatio.toFixed(1)}%`,
        targetValue: '20%+',
        suggestion: 'improve.deep_sleep',
      })
    }
  }

  // 3. Daily steps
  if (data.steps.length >= 5) {
    const avgSteps = avg(data.steps.map(d => d.steps))
    if (avgSteps < 8000) {
      candidates.push({
        id: 'daily_steps',
        priority: avgSteps < 4000 ? 1 : (avgSteps < 6000 ? 2 : 3),
        currentValue: avgSteps.toLocaleString(),
        targetValue: '8,000+',
        suggestion: 'improve.daily_steps',
      })
    }
  }

  // 4. Resting heart rate
  const resting = data.heartRate.filter(d => d.resting != null)
  if (resting.length >= 5) {
    const avgResting = avg(resting.map(d => d.resting!))
    if (avgResting > 72) {
      candidates.push({
        id: 'resting_hr',
        priority: avgResting > 85 ? 1 : (avgResting > 78 ? 2 : 3),
        currentValue: `${avgResting} bpm`,
        targetValue: '<70 bpm',
        suggestion: 'improve.resting_hr',
      })
    }
  }

  // 5. HRV level
  if (data.hrv.length >= 5) {
    const avgHRV = avg(data.hrv.map(d => d.avg))
    if (avgHRV < 40) {
      candidates.push({
        id: 'hrv_level',
        priority: avgHRV < 20 ? 1 : (avgHRV < 30 ? 2 : 3),
        currentValue: `${avgHRV} ms`,
        targetValue: '40+ ms',
        suggestion: 'improve.hrv_level',
      })
    }
  }

  // 6. Sleep duration
  if (data.sleep.length >= 5) {
    const avgSleep = avg(data.sleep.map(d => d.totalHours * 10)) / 10
    if (avgSleep < 7) {
      candidates.push({
        id: 'sleep_duration',
        priority: avgSleep < 5.5 ? 1 : (avgSleep < 6.5 ? 2 : 3),
        currentValue: `${avgSleep.toFixed(1)}h`,
        targetValue: '7-9h',
        suggestion: 'improve.sleep_duration',
      })
    }
  }

  // 7. Exercise minutes
  if (data.activity.length >= 5) {
    const avgExercise = avg(data.activity.map(d => d.exerciseMinutes))
    if (avgExercise < 30) {
      candidates.push({
        id: 'exercise_minutes',
        priority: avgExercise < 10 ? 1 : (avgExercise < 20 ? 2 : 3),
        currentValue: `${avgExercise} min`,
        targetValue: '30+ min',
        suggestion: 'improve.exercise_minutes',
      })
    }
  }

  // 8. VO2Max
  if (data.vo2Max.length >= 2) {
    const latestVO2 = data.vo2Max[data.vo2Max.length - 1].value
    if (latestVO2 < 35) {
      candidates.push({
        id: 'vo2max',
        priority: latestVO2 < 25 ? 1 : (latestVO2 < 30 ? 2 : 3),
        currentValue: `${latestVO2} mL/kg/min`,
        targetValue: '35+',
        suggestion: 'improve.vo2max',
      })
    }
  }

  // Sort by priority, return top 3
  candidates.sort((a, b) => a.priority - b.priority)
  return candidates.slice(0, 3)
}

// ========== Weekly Insights ==========

export interface InsightItem {
  id: string
  type: 'positive' | 'negative' | 'neutral'
  message: string  // i18n key
  detail: string   // computed detail string (numbers etc.)
}

export function getWeeklyInsights(data: HealthData): InsightItem[] {
  const insights: InsightItem[] = []

  // Compare last 7 days vs previous 7 days
  // Heart rate
  if (data.heartRate.length >= 14) {
    const resting = data.heartRate.filter(d => d.resting != null)
    if (resting.length >= 14) {
      const recent = avg(resting.slice(-7).map(d => d.resting!))
      const older = avg(resting.slice(-14, -7).map(d => d.resting!))
      const diff = recent - older
      if (Math.abs(diff) >= 2) {
        insights.push({
          id: 'hr_change',
          type: diff < 0 ? 'positive' : 'negative',
          message: diff < 0 ? 'insight.hr_improved' : 'insight.hr_worsened',
          detail: `${older} → ${recent} bpm (${diff > 0 ? '+' : ''}${diff})`,
        })
      }
    }
  }

  // HRV
  if (data.hrv.length >= 14) {
    const recent = avg(data.hrv.slice(-7).map(d => d.avg))
    const older = avg(data.hrv.slice(-14, -7).map(d => d.avg))
    const diff = recent - older
    if (Math.abs(diff) >= 3) {
      insights.push({
        id: 'hrv_change',
        type: diff > 0 ? 'positive' : 'negative',
        message: diff > 0 ? 'insight.hrv_improved' : 'insight.hrv_declined',
        detail: `${older} → ${recent} ms (${diff > 0 ? '+' : ''}${diff})`,
      })
    }
  }

  // Sleep duration
  if (data.sleep.length >= 14) {
    const recent = avg(data.sleep.slice(-7).map(d => d.totalHours * 10)) / 10
    const older = avg(data.sleep.slice(-14, -7).map(d => d.totalHours * 10)) / 10
    const diff = Math.round((recent - older) * 10) / 10
    if (Math.abs(diff) >= 0.3) {
      insights.push({
        id: 'sleep_change',
        type: diff > 0 ? 'positive' : 'negative',
        message: diff > 0 ? 'insight.sleep_increased' : 'insight.sleep_decreased',
        detail: `${older.toFixed(1)} → ${recent.toFixed(1)}h (${diff > 0 ? '+' : ''}${diff}h)`,
      })
    }
  }

  // Deep sleep
  if (data.sleep.length >= 14) {
    const recent = avg(data.sleep.slice(-7).map(d => d.deepHours * 10)) / 10
    const older = avg(data.sleep.slice(-14, -7).map(d => d.deepHours * 10)) / 10
    const diff = Math.round((recent - older) * 10) / 10
    if (Math.abs(diff) >= 0.2) {
      insights.push({
        id: 'deep_sleep_change',
        type: diff > 0 ? 'positive' : 'negative',
        message: diff > 0 ? 'insight.deep_improved' : 'insight.deep_declined',
        detail: `${older.toFixed(1)} → ${recent.toFixed(1)}h (${diff > 0 ? '+' : ''}${diff}h)`,
      })
    }
  }

  // Steps
  if (data.steps.length >= 14) {
    const recent = avg(data.steps.slice(-7).map(d => d.steps))
    const older = avg(data.steps.slice(-14, -7).map(d => d.steps))
    const diff = recent - older
    if (Math.abs(diff) >= 500) {
      insights.push({
        id: 'steps_change',
        type: diff > 0 ? 'positive' : 'negative',
        message: diff > 0 ? 'insight.steps_increased' : 'insight.steps_decreased',
        detail: `${older.toLocaleString()} → ${recent.toLocaleString()} (${diff > 0 ? '+' : ''}${diff.toLocaleString()})`,
      })
    }
  }

  // Active calories
  if (data.activity.length >= 14) {
    const recent = avg(data.activity.slice(-7).map(d => d.activeCalories))
    const older = avg(data.activity.slice(-14, -7).map(d => d.activeCalories))
    const diff = recent - older
    if (Math.abs(diff) >= 50) {
      insights.push({
        id: 'calories_change',
        type: diff > 0 ? 'positive' : 'negative',
        message: diff > 0 ? 'insight.calories_increased' : 'insight.calories_decreased',
        detail: `${older} → ${recent} kcal (${diff > 0 ? '+' : ''}${diff})`,
      })
    }
  }

  // Exercise minutes
  if (data.activity.length >= 14) {
    const recent = avg(data.activity.slice(-7).map(d => d.exerciseMinutes))
    const older = avg(data.activity.slice(-14, -7).map(d => d.exerciseMinutes))
    const diff = recent - older
    if (Math.abs(diff) >= 5) {
      insights.push({
        id: 'exercise_change',
        type: diff > 0 ? 'positive' : 'negative',
        message: diff > 0 ? 'insight.exercise_increased' : 'insight.exercise_decreased',
        detail: `${older} → ${recent} min (${diff > 0 ? '+' : ''}${diff})`,
      })
    }
  }

  // Blood oxygen
  if (data.bloodOxygen.length >= 14) {
    const recent = avg(data.bloodOxygen.slice(-7).map(d => d.avg * 10)) / 10
    const older = avg(data.bloodOxygen.slice(-14, -7).map(d => d.avg * 10)) / 10
    const diff = Math.round((recent - older) * 10) / 10
    if (Math.abs(diff) >= 0.5) {
      insights.push({
        id: 'spo2_change',
        type: diff > 0 ? 'positive' : 'negative',
        message: diff > 0 ? 'insight.spo2_improved' : 'insight.spo2_declined',
        detail: `${older.toFixed(1)} → ${recent.toFixed(1)}% (${diff > 0 ? '+' : ''}${diff}%)`,
      })
    }
  }

  // Add neutral insight if nothing significant found
  if (insights.length === 0) {
    insights.push({
      id: 'stable',
      type: 'neutral',
      message: 'insight.overall_stable',
      detail: '',
    })
  }

  return insights
}

// ========== Chart Interpretations ==========

export interface ChartInterpretation {
  summary: string   // i18n key for main message
  detail: string    // computed detail with numbers
  sentiment: 'good' | 'warning' | 'concern'
}

export function getHeartRateInterpretation(data: HealthData): ChartInterpretation | null {
  const hr = data.heartRate
  if (hr.length < 3) return null

  const resting = hr.filter(d => d.resting != null)
  const avgResting = resting.length > 0 ? avg(resting.map(d => d.resting!)) : null
  const avgHR = avg(hr.map(d => d.avg))
  const avgRange = avg(hr.filter(d => d.max > 0 && d.min > 0).map(d => d.max - d.min))

  if (avgResting !== null) {
    if (avgResting <= 65) {
      return { summary: 'interpret.hr.excellent', detail: `${avgResting}`, sentiment: 'good' }
    } else if (avgResting <= 75) {
      return { summary: 'interpret.hr.normal', detail: `${avgResting}`, sentiment: 'good' }
    } else if (avgResting <= 85) {
      return { summary: 'interpret.hr.elevated', detail: `${avgResting}`, sentiment: 'warning' }
    } else {
      return { summary: 'interpret.hr.high', detail: `${avgResting}`, sentiment: 'concern' }
    }
  }
  return { summary: 'interpret.hr.avg_only', detail: `${avgHR}`, sentiment: avgHR <= 80 ? 'good' : 'warning' }
}

export function getHRVInterpretation(data: HealthData): ChartInterpretation | null {
  if (data.hrv.length < 3) return null
  const avgHRV = avg(data.hrv.map(d => d.avg))
  const std = data.hrv.length >= 5 ? calcStd(data.hrv.map(d => d.avg)) : 0

  if (avgHRV >= 50) {
    return { summary: 'interpret.hrv.excellent', detail: `${avgHRV}`, sentiment: 'good' }
  } else if (avgHRV >= 35) {
    return { summary: 'interpret.hrv.normal', detail: `${avgHRV}`, sentiment: 'good' }
  } else if (avgHRV >= 20) {
    return { summary: 'interpret.hrv.low', detail: `${avgHRV}`, sentiment: 'warning' }
  } else {
    return { summary: 'interpret.hrv.very_low', detail: `${avgHRV}`, sentiment: 'concern' }
  }
}

export function getSleepInterpretation(data: HealthData): ChartInterpretation | null {
  if (data.sleep.length < 3) return null
  const avgTotal = avg(data.sleep.map(d => d.totalHours * 10)) / 10
  const avgDeep = avg(data.sleep.map(d => d.deepHours * 10)) / 10
  const deepRatio = avgTotal > 0 ? (avgDeep / avgTotal * 100) : 0

  if (avgTotal >= 7 && avgTotal <= 9 && deepRatio >= 15) {
    return { summary: 'interpret.sleep.excellent', detail: `${avgTotal.toFixed(1)}|${deepRatio.toFixed(0)}`, sentiment: 'good' }
  } else if (avgTotal >= 6.5 && avgTotal <= 9.5) {
    return { summary: 'interpret.sleep.normal', detail: `${avgTotal.toFixed(1)}|${deepRatio.toFixed(0)}`, sentiment: deepRatio >= 12 ? 'good' : 'warning' }
  } else if (avgTotal < 6.5) {
    return { summary: 'interpret.sleep.short', detail: `${avgTotal.toFixed(1)}|${deepRatio.toFixed(0)}`, sentiment: 'concern' }
  } else {
    return { summary: 'interpret.sleep.long', detail: `${avgTotal.toFixed(1)}|${deepRatio.toFixed(0)}`, sentiment: 'warning' }
  }
}

export function getStepsInterpretation(data: HealthData): ChartInterpretation | null {
  if (data.steps.length < 3) return null
  const avgSteps = avg(data.steps.map(d => d.steps))
  const daysAbove10k = data.steps.filter(d => d.steps >= 10000).length
  const ratio = (daysAbove10k / data.steps.length * 100)

  if (avgSteps >= 10000) {
    return { summary: 'interpret.steps.excellent', detail: `${avgSteps}|${ratio.toFixed(0)}`, sentiment: 'good' }
  } else if (avgSteps >= 7000) {
    return { summary: 'interpret.steps.good', detail: `${avgSteps}|${ratio.toFixed(0)}`, sentiment: 'good' }
  } else if (avgSteps >= 4000) {
    return { summary: 'interpret.steps.moderate', detail: `${avgSteps}|${ratio.toFixed(0)}`, sentiment: 'warning' }
  } else {
    return { summary: 'interpret.steps.low', detail: `${avgSteps}|${ratio.toFixed(0)}`, sentiment: 'concern' }
  }
}

export function getActivityInterpretation(data: HealthData): ChartInterpretation | null {
  if (data.activity.length < 3) return null
  const avgActive = avg(data.activity.map(d => d.activeCalories))
  const avgExercise = avg(data.activity.map(d => d.exerciseMinutes))
  const avgTotal = avg(data.activity.map(d => d.activeCalories + d.basalCalories))

  if (avgExercise >= 30 && avgActive >= 400) {
    return { summary: 'interpret.activity.excellent', detail: `${avgActive}|${avgExercise}|${avgTotal}`, sentiment: 'good' }
  } else if (avgExercise >= 20 || avgActive >= 300) {
    return { summary: 'interpret.activity.good', detail: `${avgActive}|${avgExercise}|${avgTotal}`, sentiment: 'good' }
  } else if (avgExercise >= 10 || avgActive >= 150) {
    return { summary: 'interpret.activity.moderate', detail: `${avgActive}|${avgExercise}|${avgTotal}`, sentiment: 'warning' }
  } else {
    return { summary: 'interpret.activity.low', detail: `${avgActive}|${avgExercise}|${avgTotal}`, sentiment: 'concern' }
  }
}

export function getBloodOxygenInterpretation(data: HealthData): ChartInterpretation | null {
  if (data.bloodOxygen.length < 3) return null
  const avgSpO2 = avg(data.bloodOxygen.map(d => d.avg * 10)) / 10
  const avgMin = avg(data.bloodOxygen.map(d => d.min * 10)) / 10

  if (avgSpO2 >= 97) {
    return { summary: 'interpret.spo2.excellent', detail: `${avgSpO2.toFixed(1)}|${avgMin.toFixed(1)}`, sentiment: 'good' }
  } else if (avgSpO2 >= 95) {
    return { summary: 'interpret.spo2.normal', detail: `${avgSpO2.toFixed(1)}|${avgMin.toFixed(1)}`, sentiment: 'good' }
  } else if (avgSpO2 >= 93) {
    return { summary: 'interpret.spo2.low', detail: `${avgSpO2.toFixed(1)}|${avgMin.toFixed(1)}`, sentiment: 'warning' }
  } else {
    return { summary: 'interpret.spo2.very_low', detail: `${avgSpO2.toFixed(1)}|${avgMin.toFixed(1)}`, sentiment: 'concern' }
  }
}

export function getVO2MaxInterpretation(data: HealthData): ChartInterpretation | null {
  if (data.vo2Max.length < 2) return null
  const latest = data.vo2Max[data.vo2Max.length - 1].value
  const oldest = data.vo2Max[0].value
  const trend = latest - oldest

  if (latest >= 45) {
    return { summary: 'interpret.vo2max.excellent', detail: `${latest}|${trend > 0 ? '+' : ''}${trend.toFixed(1)}`, sentiment: 'good' }
  } else if (latest >= 35) {
    return { summary: 'interpret.vo2max.good', detail: `${latest}|${trend > 0 ? '+' : ''}${trend.toFixed(1)}`, sentiment: 'good' }
  } else if (latest >= 28) {
    return { summary: 'interpret.vo2max.low', detail: `${latest}|${trend > 0 ? '+' : ''}${trend.toFixed(1)}`, sentiment: 'warning' }
  } else {
    return { summary: 'interpret.vo2max.very_low', detail: `${latest}|${trend > 0 ? '+' : ''}${trend.toFixed(1)}`, sentiment: 'concern' }
  }
}

// ========== Helpers ==========

function calcStd(values: number[]): number {
  if (values.length < 2) return 0
  const mean = values.reduce((a, b) => a + b, 0) / values.length
  const squaredDiffs = values.map(v => (v - mean) ** 2)
  return Math.sqrt(squaredDiffs.reduce((a, b) => a + b, 0) / values.length)
}

function bedtimeToMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number)
  // Normalize: 22:00 = 22*60, 01:00 = 25*60 (next day)
  return h < 12 ? (h + 24) * 60 + m : h * 60 + m
}
