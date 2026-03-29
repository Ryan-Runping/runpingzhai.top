import { useState, useMemo } from 'react'
import { useLanguage } from '../i18n/LanguageContext'
import type { HealthData, Period } from '../types'
import { filterByPeriod, computeHealthScore } from '../utils/analytics'
import {
  assessHealthRisks,
  getTopImprovements,
  getWeeklyInsights,
  getHeartRateInterpretation,
  getHRVInterpretation,
  getSleepInterpretation,
  getStepsInterpretation,
  getActivityInterpretation,
  getBloodOxygenInterpretation,
  getVO2MaxInterpretation,
} from '../utils/deepAnalysis'
import StatsBar from '../components/dashboard/StatsBar'
import HealthScoreCard from '../components/dashboard/HealthScoreCard'
import HealthRiskCard from '../components/dashboard/HealthRiskCard'
import TopImprovements from '../components/dashboard/TopImprovements'
import WeeklyInsights from '../components/dashboard/WeeklyInsights'
import HeartRateSection from '../components/dashboard/HeartRateSection'
import HRVSection from '../components/dashboard/HRVSection'
import SleepSection from '../components/dashboard/SleepSection'
import StepsSection from '../components/dashboard/StepsSection'
import ActivitySection from '../components/dashboard/ActivitySection'
import BloodOxygenSection from '../components/dashboard/BloodOxygenSection'
import VO2MaxSection from '../components/dashboard/VO2MaxSection'
import Disclaimer from '../components/dashboard/Disclaimer'

export default function DashboardPage() {
  const { t } = useLanguage()
  const [period, setPeriod] = useState<Period>('30d')

  const rawData = useMemo(() => {
    const stored = sessionStorage.getItem('healthData')
    if (!stored) return null
    try { return JSON.parse(stored) as HealthData } catch { return null }
  }, [])

  const data = useMemo(() => {
    if (!rawData) return null
    return filterByPeriod(rawData, period)
  }, [rawData, period])

  // Deep analysis computations
  const analysis = useMemo(() => {
    if (!data) return null
    return {
      score: computeHealthScore(data),
      risks: assessHealthRisks(data),
      improvements: getTopImprovements(data),
      insights: getWeeklyInsights(data),
      hrInterpretation: getHeartRateInterpretation(data),
      hrvInterpretation: getHRVInterpretation(data),
      sleepInterpretation: getSleepInterpretation(data),
      stepsInterpretation: getStepsInterpretation(data),
      activityInterpretation: getActivityInterpretation(data),
      bloodOxygenInterpretation: getBloodOxygenInterpretation(data),
      vo2MaxInterpretation: getVO2MaxInterpretation(data),
    }
  }, [data])

  if (!rawData || !data || !analysis) {
    return (
      <div className="min-h-[calc(100vh-3.5rem)] flex items-center justify-center">
        <p className="text-gray-500">{t('dashboard.no_data')}</p>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-8 py-6 md:py-8">
      {/* Header with period selector */}
      <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-bold tracking-tight">{t('nav.dashboard')}</h1>
          {rawData.dateRange && (
            <p className="text-xs text-gray-500 mt-1">
              {t('stats.dateRange')}: {rawData.dateRange.start} {t('stats.to')} {rawData.dateRange.end}
              {' '}({rawData.totalRecords.toLocaleString()} {t('stats.records')})
            </p>
          )}
        </div>
        <div className="flex rounded-xl bg-surface-card border border-border p-1">
          {(['7d', '30d', '90d', 'all'] as Period[]).map(p => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-3 md:px-4 py-1.5 rounded-lg text-xs font-medium transition-all ${period === p ? 'bg-white/10 text-white' : 'text-gray-400 hover:text-gray-300'}`}
            >
              {t(`period.${p}`)}
            </button>
          ))}
        </div>
      </div>

      {/* Stats overview */}
      <StatsBar data={data} />

      {/* Health Score + Risk Assessment row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <HealthScoreCard score={analysis.score} />
        <div className="lg:col-span-2">
          <HealthRiskCard risks={analysis.risks} />
        </div>
      </div>

      {/* Top 3 Improvements */}
      <TopImprovements items={analysis.improvements} />

      {/* Weekly Insights */}
      <WeeklyInsights insights={analysis.insights} />

      {/* Chart sections with interpretations */}
      <HeartRateSection data={data} interpretation={analysis.hrInterpretation} />
      <HRVSection data={data} interpretation={analysis.hrvInterpretation} />
      <SleepSection data={data} interpretation={analysis.sleepInterpretation} />
      <StepsSection data={data} interpretation={analysis.stepsInterpretation} />
      <ActivitySection data={data} interpretation={analysis.activityInterpretation} />
      <BloodOxygenSection data={data} interpretation={analysis.bloodOxygenInterpretation} />
      <VO2MaxSection data={data} interpretation={analysis.vo2MaxInterpretation} />

      <Disclaimer />
    </div>
  )
}
