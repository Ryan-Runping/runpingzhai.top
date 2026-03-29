import { CheckCircle, AlertTriangle, AlertCircle, type LucideIcon } from 'lucide-react'
import { useLanguage } from '../../i18n/LanguageContext'
import type { ChartInterpretation } from '../../utils/deepAnalysis'

interface Props {
  interpretation: ChartInterpretation | null
}

const sentimentConfig: Record<string, { bg: string; border: string; Icon: LucideIcon; text: string }> = {
  good:    { bg: 'bg-green-500/6', border: 'border-green-500/15', Icon: CheckCircle, text: 'text-green-400/90' },
  warning: { bg: 'bg-amber-500/6', border: 'border-amber-500/15', Icon: AlertTriangle, text: 'text-amber-400/90' },
  concern: { bg: 'bg-red-500/6', border: 'border-red-500/15', Icon: AlertCircle, text: 'text-red-400/90' },
}

export default function ChartInsight({ interpretation }: Props) {
  const { t } = useLanguage()

  if (!interpretation) return null

  const cfg = sentimentConfig[interpretation.sentiment]

  return (
    <div className={`mt-3 rounded-lg ${cfg.bg} border ${cfg.border} px-3.5 py-2.5 flex items-start gap-2`}>
      <cfg.Icon className={`mt-0.5 flex-shrink-0 ${cfg.text}`} size={14} />
      <p className={`text-xs leading-relaxed ${cfg.text}`}>
        {t(interpretation.summary).replace('{value}', interpretation.detail.split('|')[0])}
      </p>
    </div>
  )
}
