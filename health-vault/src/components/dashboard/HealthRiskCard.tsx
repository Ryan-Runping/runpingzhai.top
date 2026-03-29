import { HeartPulse, Brain, BedDouble, BatteryLow, Armchair, Wind, PersonStanding, Shield, Hospital, AlertTriangle, type LucideIcon } from 'lucide-react'
import { useLanguage } from '../../i18n/LanguageContext'
import type { RiskItem, RiskLevel } from '../../utils/deepAnalysis'

interface Props {
  risks: RiskItem[]
}

const levelConfig: Record<RiskLevel, { bg: string; border: string; dot: string; text: string; labelKey: string }> = {
  high: { bg: 'bg-red-500/8', border: 'border-red-500/25', dot: 'bg-red-500', text: 'text-red-400', labelKey: 'risk.level.high' },
  moderate: { bg: 'bg-amber-500/8', border: 'border-amber-500/25', dot: 'bg-amber-500', text: 'text-amber-400', labelKey: 'risk.level.moderate' },
  low: { bg: 'bg-green-500/8', border: 'border-green-500/25', dot: 'bg-green-500', text: 'text-green-400', labelKey: 'risk.level.low' },
}

const riskIcons: Record<string, LucideIcon> = {
  arrhythmia: HeartPulse,
  cardiovascular: HeartPulse,
  autonomic: Brain,
  sleep_disorder: BedDouble,
  fatigue: BatteryLow,
  sedentary: Armchair,
  respiratory: Wind,
  cardio_fitness: PersonStanding,
}

export default function HealthRiskCard({ risks }: Props) {
  const { t } = useLanguage()

  if (risks.length === 0) {
    return (
      <div className="rounded-2xl border border-green-500/20 bg-green-500/5 p-5 md:p-6 mb-6">
        <div className="flex items-center gap-3 mb-3">
          <Shield className="text-green-400" size={20} />
          <h2 className="text-base font-semibold">{t('risk.title')}</h2>
        </div>
        <p className="text-sm text-green-400">{t('risk.all_clear')}</p>
      </div>
    )
  }

  return (
    <div className="rounded-2xl border border-border bg-surface-card p-5 md:p-6 mb-6">
      <div className="flex items-center gap-3 mb-5">
        <Hospital className="text-gray-400" size={20} />
        <h2 className="text-base font-semibold">{t('risk.title')}</h2>
        <span className="ml-auto text-xs text-gray-500">{t('risk.subtitle')}</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {risks.map(risk => {
          const cfg = levelConfig[risk.level]
          return (
            <div key={risk.id} className={`rounded-xl border ${cfg.border} ${cfg.bg} p-4 transition-all hover:scale-[1.01]`}>
              <div className="flex items-center gap-2.5 mb-2.5">
                {(() => { const Icon = riskIcons[risk.id] || AlertTriangle; return <Icon size={18} className="text-gray-300" /> })()}
                <span className="text-sm font-medium text-gray-200">{t(`risk.name.${risk.id}`)}</span>
                <span className={`ml-auto inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold ${cfg.text} ${cfg.bg}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
                  {t(cfg.labelKey)}
                </span>
              </div>
              <ul className="space-y-1">
                {risk.factors.map((f, i) => (
                  <li key={i} className="text-xs text-gray-400 flex items-start gap-1.5">
                    <span className="text-gray-600 mt-0.5">•</span>
                    <span>{t(f)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )
        })}
      </div>
    </div>
  )
}
