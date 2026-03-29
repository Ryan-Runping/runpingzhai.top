import { Flame } from 'lucide-react'
import type { HealthData } from '../../types'
import { avg } from '../../utils/analytics'
import { useLanguage } from '../../i18n/LanguageContext'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts'
import type { ChartInterpretation } from '../../utils/deepAnalysis'
import ChartInsight from './ChartInsight'

export default function ActivitySection({ data, interpretation }: { data: HealthData; interpretation?: ChartInterpretation | null }) {
  const { t } = useLanguage()

  const chartData = data.activity.map(d => ({
    date: d.date.slice(5),
    active: d.activeCalories,
    basal: d.basalCalories,
    exercise: d.exerciseMinutes,
  }))

  if (chartData.length === 0) return null

  const avgActive = avg(data.activity.map(d => d.activeCalories))
  const avgBasal = avg(data.activity.map(d => d.basalCalories))
  const avgExercise = avg(data.activity.map(d => d.exerciseMinutes))
  const avgTotal = avgActive + avgBasal

  return (
    <div className="rounded-2xl border border-border bg-surface-card p-5 md:p-6 mb-6">
      <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
        <div className="flex items-center gap-2">
          <Flame className="text-orange-400" size={18} />
          <h2 className="text-base font-semibold">{t('card.activity')}</h2>
        </div>
        <div className="flex items-center gap-4 text-xs text-gray-500 flex-wrap">
          <span>{t('activity.active_cal')}: <strong className="text-orange-400">{avgActive} {t('unit.kcal')}</strong></span>
          <span>{t('activity.total_cal')}: <strong className="text-gray-300">{avgTotal} {t('unit.kcal')}</strong></span>
          <span>{t('activity.exercise')}: <strong className="text-emerald-400">{avgExercise} {t('unit.min')}</strong></span>
        </div>
      </div>

      {/* Dual chart: calories bar + exercise bar */}
      <div className="h-[280px] -ml-2">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e2333" vertical={false} />
            <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#555570' }} axisLine={false} tickLine={false} />
            <YAxis yAxisId="cal" tick={{ fontSize: 11, fill: '#555570' }} axisLine={false} tickLine={false} />
            <YAxis yAxisId="min" orientation="right" tick={{ fontSize: 11, fill: '#555570' }} axisLine={false} tickLine={false} />
            <Tooltip
              contentStyle={{ backgroundColor: '#141720', border: '1px solid #1e2333', borderRadius: '12px', fontSize: '12px' }}
              labelStyle={{ color: '#8888a0' }}
              formatter={(v: number, name: string) => {
                if (name === t('activity.exercise')) return [`${v} min`, name]
                return [`${v} kcal`, name]
              }}
            />
            <Legend wrapperStyle={{ fontSize: '11px', color: '#8888a0' }} />
            <Bar yAxisId="cal" dataKey="active" stackId="cal" fill="#f97316" name={t('activity.active_cal')} maxBarSize={28} radius={[0, 0, 0, 0]} />
            <Bar yAxisId="cal" dataKey="basal" stackId="cal" fill="#78716c" name={t('activity.basal_cal')} maxBarSize={28} radius={[4, 4, 0, 0]} fillOpacity={0.4} />
            <Bar yAxisId="min" dataKey="exercise" fill="#10b981" name={t('activity.exercise')} maxBarSize={12} radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <ChartInsight interpretation={interpretation ?? null} />
    </div>
  )
}
