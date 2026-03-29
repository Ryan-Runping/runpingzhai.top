import type { HealthData } from '../../types'
import { avg } from '../../utils/analytics'
import { useLanguage } from '../../i18n/LanguageContext'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts'
import type { ChartInterpretation } from '../../utils/deepAnalysis'
import ChartInsight from './ChartInsight'

export default function SleepSection({ data, interpretation }: { data: HealthData; interpretation?: ChartInterpretation | null }) {
  const { t } = useLanguage()

  const chartData = data.sleep.map(d => ({
    date: d.date.slice(5),
    deep: d.deepHours,
    rem: d.remHours,
    core: d.coreHours,
    total: d.totalHours,
  }))

  if (chartData.length === 0) return null

  const avgTotal = (avg(data.sleep.map(d => d.totalHours * 10)) / 10).toFixed(1)
  const avgDeep = (avg(data.sleep.map(d => d.deepHours * 10)) / 10).toFixed(1)
  const avgRem = (avg(data.sleep.map(d => d.remHours * 10)) / 10).toFixed(1)
  const avgBedtime = data.sleep.filter(d => d.bedtime).map(d => d.bedtime!)
  const avgWake = data.sleep.filter(d => d.wakeTime).map(d => d.wakeTime!)

  return (
    <div className="rounded-2xl border border-border bg-surface-card p-5 md:p-6 mb-6">
      <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
        <div className="flex items-center gap-2">
          <span className="text-lg">&#x263D;</span>
          <h2 className="text-base font-semibold">{t('card.sleep')}</h2>
        </div>
        <div className="flex items-center gap-4 text-xs text-gray-500 flex-wrap">
          <span>{t('sleep.duration')}: <strong className="text-blue-400">{avgTotal} {t('unit.hours')}</strong></span>
          <span>{t('sleep.deep')}: <strong className="text-indigo-400">{avgDeep} {t('unit.hours')}</strong></span>
          <span>{t('sleep.rem')}: <strong className="text-purple-400">{avgRem} {t('unit.hours')}</strong></span>
          {avgBedtime.length > 0 && <span>{t('sleep.bedtime')}: ~{avgBedtime[Math.floor(avgBedtime.length / 2)]}</span>}
          {avgWake.length > 0 && <span>{t('sleep.waketime')}: ~{avgWake[Math.floor(avgWake.length / 2)]}</span>}
        </div>
      </div>
      <div className="h-[280px] -ml-2">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e2333" vertical={false} />
            <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#555570' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: '#555570' }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ backgroundColor: '#141720', border: '1px solid #1e2333', borderRadius: '12px', fontSize: '12px' }} labelStyle={{ color: '#8888a0' }} formatter={(v: number) => [`${v.toFixed(1)}h`]} />
            <Legend wrapperStyle={{ fontSize: '11px', color: '#8888a0' }} />
            <Bar dataKey="deep" stackId="sleep" fill="#4338ca" radius={[0, 0, 0, 0]} name={t('sleep.deep')} maxBarSize={32} />
            <Bar dataKey="rem" stackId="sleep" fill="#7c3aed" name={t('sleep.rem')} maxBarSize={32} />
            <Bar dataKey="core" stackId="sleep" fill="#60a5fa" name={t('sleep.core')} radius={[4, 4, 0, 0]} maxBarSize={32} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <ChartInsight interpretation={interpretation ?? null} />
    </div>
  )
}
