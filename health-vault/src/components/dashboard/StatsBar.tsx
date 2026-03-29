import { Heart, Activity, Moon, Zap, Flame, Timer, Wind, PersonStanding, type LucideIcon } from 'lucide-react'
import { useLanguage } from '../../i18n/LanguageContext'
import type { HealthData } from '../../types'
import { avg } from '../../utils/analytics'

export default function StatsBar({ data }: { data: HealthData }) {
  const { t } = useLanguage()

  const avgHR = avg(data.heartRate.map(d => d.avg))
  const restingEntries = data.heartRate.filter(d => d.resting != null)
  const restingHR = restingEntries.length > 0 ? avg(restingEntries.map(d => d.resting!)) : null
  const avgHRV = avg(data.hrv.map(d => d.avg))
  const avgSleep = data.sleep.length > 0 ? (avg(data.sleep.map(d => d.totalHours * 10)) / 10) : 0
  const avgSteps = data.steps.length > 0 ? avg(data.steps.map(d => d.steps)) : 0
  const avgActiveCal = data.activity.length > 0 ? avg(data.activity.map(d => d.activeCalories)) : 0
  const avgExercise = data.activity.length > 0 ? avg(data.activity.map(d => d.exerciseMinutes)) : 0
  const avgSpO2 = data.bloodOxygen.length > 0 ? (avg(data.bloodOxygen.map(d => d.avg * 10)) / 10) : 0
  const latestVO2 = data.vo2Max.length > 0 ? data.vo2Max[data.vo2Max.length - 1].value : 0

  const stats: { label: string; value: string; unit: string; color: string; Icon: LucideIcon }[] = [
    { label: t('heart.resting'), value: restingHR != null ? `${restingHR}` : '--', unit: t('unit.bpm'), color: 'text-red-400', Icon: Heart },
    { label: t('hrv.avg'), value: data.hrv.length > 0 ? `${avgHRV}` : '--', unit: t('unit.ms'), color: 'text-violet-400', Icon: Activity },
    { label: t('sleep.duration'), value: data.sleep.length > 0 ? `${avgSleep}` : '--', unit: t('unit.hours'), color: 'text-blue-400', Icon: Moon },
    { label: t('steps.avg'), value: avgSteps > 0 ? avgSteps.toLocaleString() : '--', unit: t('unit.steps'), color: 'text-green-400', Icon: Zap },
  ]

  // Conditionally add new stats if data exists
  if (data.activity.length > 0) {
    stats.push(
      { label: t('activity.active_cal'), value: avgActiveCal > 0 ? `${avgActiveCal}` : '--', unit: t('unit.kcal'), color: 'text-orange-400', Icon: Flame },
      { label: t('activity.exercise'), value: avgExercise > 0 ? `${avgExercise}` : '--', unit: t('unit.min'), color: 'text-emerald-400', Icon: Timer },
    )
  }
  if (data.bloodOxygen.length > 0) {
    stats.push(
      { label: t('spo2.avg'), value: avgSpO2 > 0 ? `${avgSpO2.toFixed(1)}` : '--', unit: '%', color: 'text-cyan-400', Icon: Wind },
    )
  }
  if (data.vo2Max.length > 0) {
    stats.push(
      { label: t('vo2max.latest'), value: latestVO2 > 0 ? `${latestVO2}` : '--', unit: t('unit.ml_kg_min'), color: 'text-teal-400', Icon: PersonStanding },
    )
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
      {stats.map(s => (
        <div key={s.label} className="rounded-xl border border-border bg-surface-card p-4">
          <div className="flex items-center gap-2 mb-2">
            <s.Icon className={s.color} size={14} />
            <span className="text-xs text-gray-500">{s.label}</span>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className={`text-2xl font-bold ${s.color}`}>{s.value}</span>
            <span className="text-xs text-gray-500">{s.unit}</span>
          </div>
        </div>
      ))}
    </div>
  )
}
