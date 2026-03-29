import { TrendingUp, TrendingDown, Minus, ClipboardList, type LucideIcon } from 'lucide-react'
import { useLanguage } from '../../i18n/LanguageContext'
import type { InsightItem } from '../../utils/deepAnalysis'

interface Props {
  insights: InsightItem[]
}

const typeConfig: Record<string, { Icon: LucideIcon; bg: string; border: string; text: string }> = {
  positive: { Icon: TrendingUp, bg: 'bg-green-500/8', border: 'border-green-500/20', text: 'text-green-400' },
  negative: { Icon: TrendingDown, bg: 'bg-red-500/8', border: 'border-red-500/20', text: 'text-red-400' },
  neutral:  { Icon: Minus, bg: 'bg-gray-500/8', border: 'border-gray-500/20', text: 'text-gray-400' },
}

export default function WeeklyInsights({ insights }: Props) {
  const { t } = useLanguage()

  if (insights.length === 0) return null

  return (
    <div className="rounded-2xl border border-border bg-surface-card p-5 md:p-6 mb-6">
      <div className="flex items-center gap-3 mb-5">
        <ClipboardList className="text-gray-400" size={20} />
        <h2 className="text-base font-semibold">{t('insight.title')}</h2>
        <span className="ml-auto text-xs text-gray-500">{t('insight.subtitle')}</span>
      </div>

      <div className="space-y-2.5">
        {insights.map(item => {
          const cfg = typeConfig[item.type]
          return (
            <div key={item.id} className={`rounded-xl ${cfg.bg} border ${cfg.border} px-4 py-3 flex items-start gap-3`}>
              <cfg.Icon className={`mt-0.5 ${cfg.text}`} size={16} />
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-medium ${cfg.text}`}>{t(item.message)}</p>
                {item.detail && (
                  <p className="text-xs text-gray-500 font-mono mt-0.5">{item.detail}</p>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
