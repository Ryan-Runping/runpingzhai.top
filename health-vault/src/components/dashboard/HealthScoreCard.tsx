import { useLanguage } from '../../i18n/LanguageContext'

interface ScoreProps {
  score: { heart: number; recovery: number; activity: number; sleep: number; cardioFitness: number; hasCardioData: boolean; overall: number }
}

function ScoreRing({ value, size = 120, strokeWidth = 8 }: { value: number; size?: number; strokeWidth?: number }) {
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (value / 100) * circumference
  const color = value >= 80 ? '#22c55e' : value >= 60 ? '#f59e0b' : value >= 40 ? '#f97316' : '#ef4444'

  return (
    <svg width={size} height={size} className="transform -rotate-90">
      <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#1e2333" strokeWidth={strokeWidth} />
      <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={offset} className="transition-all duration-1000 ease-out" />
    </svg>
  )
}

function getLabel(value: number, t: (k: string) => string) {
  if (value >= 80) return { text: t('score.excellent'), cls: 'text-green-400' }
  if (value >= 65) return { text: t('score.good'), cls: 'text-yellow-400' }
  if (value >= 45) return { text: t('score.fair'), cls: 'text-orange-400' }
  return { text: t('score.poor'), cls: 'text-red-400' }
}

export default function HealthScoreCard({ score }: ScoreProps) {
  const { t } = useLanguage()
  const label = getLabel(score.overall, t)

  const categories = [
    { name: t('score.heart'), value: score.heart, color: 'bg-red-500' },
    { name: t('score.recovery'), value: score.recovery, color: 'bg-violet-500' },
    { name: t('score.activity'), value: score.activity, color: 'bg-green-500' },
    { name: t('score.sleep'), value: score.sleep, color: 'bg-blue-500' },
    ...(score.hasCardioData ? [{ name: t('score.cardio_fitness'), value: score.cardioFitness, color: 'bg-teal-500' }] : []),
  ]

  return (
    <div className="rounded-2xl border border-border bg-surface-card p-5 md:p-6">
      <h3 className="text-sm font-semibold text-gray-300 mb-4">{t('score.title')}</h3>
      <div className="flex flex-col items-center">
        <div className="relative mb-3">
          <ScoreRing value={score.overall} />
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-bold">{score.overall}</span>
          </div>
        </div>
        <span className={`text-xs font-medium ${label.cls}`}>{label.text}</span>
      </div>
      <div className="mt-4 space-y-3">
        {categories.map(c => (
          <div key={c.name}>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-gray-400">{c.name}</span>
              <span className="text-gray-500">{c.value}</span>
            </div>
            <div className="h-1.5 rounded-full bg-surface-dim overflow-hidden">
              <div className={`h-full rounded-full ${c.color} transition-all duration-1000`} style={{ width: `${c.value}%` }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
