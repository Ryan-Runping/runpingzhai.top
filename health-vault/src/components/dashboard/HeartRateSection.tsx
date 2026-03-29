import type { HealthData } from '../../types'
import { avg } from '../../utils/analytics'
import { useLanguage } from '../../i18n/LanguageContext'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import type { ChartInterpretation } from '../../utils/deepAnalysis'
import ChartInsight from './ChartInsight'

export default function HeartRateSection({ data, interpretation }: { data: HealthData; interpretation?: ChartInterpretation | null }) {
  const { t } = useLanguage()

  const resting = data.heartRate.filter(d => d.resting != null)
  const restingHR = resting.length > 0 ? avg(resting.map(d => d.resting!)) : null

  const chartData = data.heartRate.map(d => ({
    date: d.date.slice(5),
    avg: d.avg,
    min: d.min,
    max: d.max,
    resting: d.resting,
  }))

  if (chartData.length === 0) return null

  return (
    <div className="rounded-2xl border border-border bg-surface-card p-5 md:p-6 mb-6">
      <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
        <div className="flex items-center gap-2">
          <span className="text-lg">&#x2764;&#xFE0F;</span>
          <h2 className="text-base font-semibold">{t('card.heart_rate')}</h2>
        </div>
        <div className="flex items-center gap-4 text-xs text-gray-500">
          <span>{t('heart.resting')}: <strong className="text-red-400">{restingHR ?? '--'} {t('unit.bpm')}</strong></span>
          <span>{t('heart.avg')}: <strong className="text-gray-300">{avg(data.heartRate.map(d => d.avg))} {t('unit.bpm')}</strong></span>
        </div>
      </div>
      <div className="h-[280px] -ml-2">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="hrGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e2333" vertical={false} />
            <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#555570' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: '#555570' }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ backgroundColor: '#141720', border: '1px solid #1e2333', borderRadius: '12px', fontSize: '12px' }} labelStyle={{ color: '#8888a0' }} />
            <Area type="monotone" dataKey="avg" stroke="#ef4444" strokeWidth={2} fill="url(#hrGrad)" name={t('heart.avg')} dot={false} activeDot={{ r: 4, fill: '#ef4444' }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <ChartInsight interpretation={interpretation ?? null} />
    </div>
  )
}
