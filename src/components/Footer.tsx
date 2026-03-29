import { Gamepad2 } from 'lucide-react'
import { useLanguage } from '../i18n/LanguageContext'

export default function Footer() {
  const { t } = useLanguage()

  return (
    <footer className="bg-white border-t border-gray-200 py-8 mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Gamepad2 className="text-blue-500" size={20} />
            <span className="font-semibold text-gray-800">{t('footer.brand')}</span>
            <span className="text-sm text-gray-400">{t('footer.tagline')}</span>
          </div>
          <div className="text-sm text-gray-400">
            © {new Date().getFullYear()} {t('footer.copyright')}
          </div>
        </div>
      </div>
    </footer>
  )
}
