import { Wind } from 'lucide-react'
import type { HealthData } from '../../types'
import { avg } from '../../utils/analytics'
import { useLanguage } from '../../i18n/LanguageContext'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine } from 'recharts'
import type { ChartInterpretation } from '../../utils/deepAnalysis'
import ChartInsight from './ChartInsight'

export default function BloodOxygenSection({ data, interpretation }: { data: HealthData; interpretation?: ChartInterpretation | null }) {
  const { t } = useLanguage()

  const chartData = data.bloodOxygen.map(d => ({
    date: d.date.slice(5),
    avg: d.avg,
    min: d.min,
  }))

  if (chartData.length === 0) return null

  const avgSpO2 = (avg(data.bloodOxygen.map(d => d.avg * 10)) / 10).toFixed(1)
  const minSpO2 = (Math.min(...data.bloodOxygen.map(d => d.min))).toFixed(1)

  return (
    <div className="rounded-2xl border border-border bg-surface-card p-5 md:p-6 mb-6">
      <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
        <div className="flex items-center gap-2">
          <Wind className="text-cyan-400" size={18} />
          <h2 className="text-base font-semibold">{t('card.blood_oxygen')}</h2>
        </div>
        <div className="flex items-center gap-4 text-xs text-gray-500">
          <span>{t('spo2.avg')}: <strong className="text-cyan-400">{avgSpO2}%</strong></span>
          <span>{t('spo2.min')}: <strong className="text-gray-300">{minSpO2}%</strong></span>
          <span>({data.bloodOxygen.length} {t('unit.days')})</span>
        </div>
      </div>
      <div className="h-[240px] -ml-2">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="spo2Grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="spo2MinGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.15} />
                <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e2333" vertical={false} />
            <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#555570' }} axisLine={false} tickLine={false} />
            <YAxis domain={[88, 100]} tick={{ fontSize: 11, fill: '#555570' }} axisLine={false} tickLine={false} />
            <ReferenceLine y={95} stroke="#22c55e" strokeDasharray="4 4" strokeOpacity={0.4} />
            <Tooltip
              contentStyle={{ backgroundColor: '#141720', border: '1px solid #1e2333', borderRadius: '12px', fontSize: '12px' }}
              labelStyle={{ color: '#8888a0' }}
              formatter={(v: number, name: string) => [`${v.toFixed(1)}%`, name]}
            />
            <Area type="monotone" dataKey="avg" stroke="#06b6d4" strokeWidth={2} fill="url(#spo2Grad)" name={t('spo2.avg')} dot={false} activeDot={{ r: 4, fill: '#06b6d4' }} />
            <Area type="monotone" dataKey="min" stroke="#f59e0b" strokeWidth={1.5} fill="url(#spo2MinGrad)" name={t('spo2.min')} dot={false} strokeDasharray="4 3" activeDot={{ r: 3, fill: '#f59e0b' }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <ChartInsight interpretation={interpretation ?? null} />
    </div>
  )
}
