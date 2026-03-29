import { useLanguage } from '../../i18n/LanguageContext'

export default function Disclaimer() {
  const { t } = useLanguage()
  return (
    <div className="rounded-xl border border-yellow-500/20 bg-yellow-500/5 p-4 mb-8">
      <div className="flex items-start gap-3">
        <span className="text-yellow-500 text-sm mt-0.5">!</span>
        <div>
          <p className="text-xs font-medium text-yellow-400/80 mb-1">{t('disclaimer.title')}</p>
          <p className="text-xs text-yellow-500/60 leading-relaxed">{t('disclaimer.text')}</p>
        </div>
      </div>
    </div>
  )
}
