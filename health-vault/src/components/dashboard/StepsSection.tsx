import type { HealthData } from '../../types'
import { avg } from '../../utils/analytics'
import { useLanguage } from '../../i18n/LanguageContext'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import type { ChartInterpretation } from '../../utils/deepAnalysis'
import ChartInsight from './ChartInsight'

export default function StepsSection({ data, interpretation }: { data: HealthData; interpretation?: ChartInterpretation | null }) {
  const { t } = useLanguage()

  const chartData = data.steps.map(d => ({
    date: d.date.slice(5),
    steps: d.steps,
    distance: d.distance,
  }))

  if (chartData.length === 0) return null

  const avgSteps = avg(data.steps.map(d => d.steps))
  const avgDist = data.steps.length > 0
    ? (data.steps.reduce((a, d) => a + d.distance, 0) / data.steps.length).toFixed(1)
    : '0'

  return (
    <div className="rounded-2xl border border-border bg-surface-card p-5 md:p-6 mb-6">
      <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
        <div className="flex items-center gap-2">
          <span className="text-lg">&#x26A1;</span>
          <h2 className="text-base font-semibold">{t('card.steps')}</h2>
        </div>
        <div className="flex items-center gap-4 text-xs text-gray-500">
          <span>{t('steps.avg')}: <strong className="text-green-400">{avgSteps.toLocaleString()} {t('unit.steps')}</strong></span>
          <span>{t('steps.distance')}: <strong className="text-gray-300">{avgDist} {t('unit.km')}</strong></span>
        </div>
      </div>
      <div className="h-[240px] -ml-2">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="stepsGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e2333" vertical={false} />
            <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#555570' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: '#555570' }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ backgroundColor: '#141720', border: '1px solid #1e2333', borderRadius: '12px', fontSize: '12px' }} labelStyle={{ color: '#8888a0' }} formatter={(v: number) => [v.toLocaleString(), t('unit.steps')]} />
            <Area type="monotone" dataKey="steps" stroke="#22c55e" strokeWidth={2} fill="url(#stepsGrad)" name={t('unit.steps')} dot={false} activeDot={{ r: 4, fill: '#22c55e' }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <ChartInsight interpretation={interpretation ?? null} />
    </div>
  )
}
