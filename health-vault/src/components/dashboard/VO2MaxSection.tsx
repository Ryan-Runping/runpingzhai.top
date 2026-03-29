import { PersonStanding } from 'lucide-react'
import type { HealthData } from '../../types'
import { useLanguage } from '../../i18n/LanguageContext'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine } from 'recharts'
import type { ChartInterpretation } from '../../utils/deepAnalysis'
import ChartInsight from './ChartInsight'

export default function VO2MaxSection({ data, interpretation }: { data: HealthData; interpretation?: ChartInterpretation | null }) {
  const { t } = useLanguage()

  const chartData = data.vo2Max.map(d => ({
    date: d.date.slice(5),
    value: d.value,
  }))

  if (chartData.length < 2) return null

  const latest = data.vo2Max[data.vo2Max.length - 1].value
  const earliest = data.vo2Max[0].value
  const trend = latest - earliest
  const trendStr = trend > 0 ? `+${trend.toFixed(1)}` : trend.toFixed(1)

  // VO2Max fitness level classification
  const getLevel = (v: number): { label: string; color: string } => {
    if (v >= 50) return { label: t('vo2max.superior'), color: 'text-emerald-400' }
    if (v >= 45) return { label: t('vo2max.excellent'), color: 'text-green-400' }
    if (v >= 40) return { label: t('vo2max.good'), color: 'text-blue-400' }
    if (v >= 35) return { label: t('vo2max.fair'), color: 'text-yellow-400' }
    if (v >= 30) return { label: t('vo2max.below_avg'), color: 'text-orange-400' }
    return { label: t('vo2max.poor'), color: 'text-red-400' }
  }

  const level = getLevel(latest)

  return (
    <div className="rounded-2xl border border-border bg-surface-card p-5 md:p-6 mb-6">
      <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
        <div className="flex items-center gap-2">
          <PersonStanding className="text-teal-400" size={18} />
          <h2 className="text-base font-semibold">{t('card.vo2max')}</h2>
        </div>
        <div className="flex items-center gap-4 text-xs text-gray-500 flex-wrap">
          <span>{t('vo2max.section_latest')}: <strong className="text-teal-400">{latest} {t('unit.ml_kg_min')}</strong></span>
          <span>{t('vo2max.level')}: <strong className={level.color}>{level.label}</strong></span>
          <span>{t('vo2max.trend')}: <strong className={trend >= 0 ? 'text-green-400' : 'text-red-400'}>{trendStr}</strong></span>
        </div>
      </div>
      <div className="h-[240px] -ml-2">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e2333" vertical={false} />
            <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#555570' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: '#555570' }} axisLine={false} tickLine={false} />
            <ReferenceLine y={35} stroke="#22c55e" strokeDasharray="4 4" strokeOpacity={0.3} label={{ value: t('vo2max.fair'), position: 'left', fill: '#555570', fontSize: 10 }} />
            <Tooltip
              contentStyle={{ backgroundColor: '#141720', border: '1px solid #1e2333', borderRadius: '12px', fontSize: '12px' }}
              labelStyle={{ color: '#8888a0' }}
              formatter={(v: number) => [`${v} ${t('unit.ml_kg_min')}`, 'VO₂Max']}
            />
            <Line
              type="monotone"
              dataKey="value"
              stroke="#14b8a6"
              strokeWidth={2.5}
              dot={{ r: 4, fill: '#14b8a6', stroke: '#141720', strokeWidth: 2 }}
              activeDot={{ r: 6, fill: '#14b8a6' }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <ChartInsight interpretation={interpretation ?? null} />
    </div>
  )
}
