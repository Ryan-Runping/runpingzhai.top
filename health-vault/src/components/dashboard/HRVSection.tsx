import type { HealthData } from '../../types'
import { avg } from '../../utils/analytics'
import { useLanguage } from '../../i18n/LanguageContext'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts'
import type { ChartInterpretation } from '../../utils/deepAnalysis'
import ChartInsight from './ChartInsight'

export default function HRVSection({ data, interpretation }: { data: HealthData; interpretation?: ChartInterpretation | null }) {
  const { t } = useLanguage()
  const avgHRV = avg(data.hrv.map(d => d.avg))

  const chartData = data.hrv.map(d => ({
    date: d.date.slice(5),
    value: d.avg,
  }))

  if (chartData.length === 0) return null

  return (
    <div className="rounded-2xl border border-border bg-surface-card p-5 md:p-6 mb-6">
      <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
        <div className="flex items-center gap-2">
          <span className="text-lg">~</span>
          <h2 className="text-base font-semibold">{t('card.hrv')}</h2>
        </div>
        <div className="flex items-center gap-2 text-xs text-gray-500">
          <span>{t('hrv.avg')}: <strong className="text-violet-400">{avgHRV} {t('unit.ms')}</strong></span>
          <span>({data.hrv.length} {t('unit.days')})</span>
        </div>
      </div>
      <div className="h-[240px] -ml-2">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e2333" vertical={false} />
            <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#555570' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: '#555570' }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ backgroundColor: '#141720', border: '1px solid #1e2333', borderRadius: '12px', fontSize: '12px' }} labelStyle={{ color: '#8888a0' }} formatter={(v: number) => [`${v} ms`, 'HRV']} />
            <Bar dataKey="value" radius={[4, 4, 0, 0]} maxBarSize={24}>
              {chartData.map((entry, idx) => (
                <Cell key={idx} fill={entry.value >= 40 ? '#8b5cf6' : entry.value >= 25 ? '#a78bfa' : '#c4b5fd'} fillOpacity={entry.value >= 40 ? 0.9 : 0.5} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <ChartInsight interpretation={interpretation ?? null} />
    </div>
  )
}
