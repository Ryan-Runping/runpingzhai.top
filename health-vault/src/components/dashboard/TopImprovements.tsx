import { Clock, Moon, PersonStanding, Heart, BarChart3, BedDouble, Timer, Wind, Target, Pin, type LucideIcon } from 'lucide-react'
import { useLanguage } from '../../i18n/LanguageContext'
import type { ImprovementItem } from '../../utils/deepAnalysis'

interface Props {
  items: ImprovementItem[]
}

const priorityColors = [
  { ring: 'ring-red-500/30', bg: 'bg-red-500/10', text: 'text-red-400', num: 'text-red-400' },
  { ring: 'ring-amber-500/30', bg: 'bg-amber-500/10', text: 'text-amber-400', num: 'text-amber-400' },
  { ring: 'ring-blue-500/30', bg: 'bg-blue-500/10', text: 'text-blue-400', num: 'text-blue-400' },
]

const itemIcons: Record<string, LucideIcon> = {
  sleep_regularity: Clock,
  deep_sleep: Moon,
  daily_steps: PersonStanding,
  resting_hr: Heart,
  hrv_level: BarChart3,
  sleep_duration: BedDouble,
  exercise_minutes: Timer,
  vo2max: Wind,
}

export default function TopImprovements({ items }: Props) {
  const { t } = useLanguage()

  if (items.length === 0) return null

  return (
    <div className="rounded-2xl border border-border bg-surface-card p-5 md:p-6 mb-6">
      <div className="flex items-center gap-3 mb-5">
        <Target className="text-red-400" size={20} />
        <h2 className="text-base font-semibold">{t('improve.title')}</h2>
      </div>

      <div className="space-y-3">
        {items.map((item, idx) => {
          const color = priorityColors[idx] || priorityColors[2]
          return (
            <div key={item.id} className={`rounded-xl border border-border bg-surface-dim/50 p-4 ring-1 ${color.ring}`}>
              <div className="flex items-start gap-3.5">
                <div className={`flex-shrink-0 w-8 h-8 rounded-lg ${color.bg} flex items-center justify-center text-sm font-bold ${color.num}`}>
                  {idx + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1.5">
                    {(() => { const Icon = itemIcons[item.id] || Pin; return <Icon size={16} className="text-gray-300" /> })()}
                    <span className="text-sm font-medium text-gray-200">{t(`improve.name.${item.id}`)}</span>
                  </div>

                  <div className="flex items-center gap-3 mb-2">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] text-gray-500 uppercase">{t('improve.current')}</span>
                      <span className="text-xs font-mono text-gray-300">{item.currentValue}</span>
                    </div>
                    <svg className="w-3.5 h-3.5 text-gray-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M5 12h14M12 5l7 7-7 7"/>
                    </svg>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] text-gray-500 uppercase">{t('improve.target')}</span>
                      <span className={`text-xs font-mono font-semibold ${color.text}`}>{item.targetValue}</span>
                    </div>
                  </div>

                  <p className="text-xs text-gray-400 leading-relaxed">{t(item.suggestion)}</p>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
