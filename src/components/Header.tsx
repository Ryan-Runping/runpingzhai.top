import { Link } from 'react-router-dom'
import { useLanguage } from '../i18n/LanguageContext'

export default function Header() {
  const { lang, setLang, t } = useLanguage()

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center text-xl shadow-lg shadow-blue-500/20">
              🎮
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900 tracking-tight">{t('header.brand')}</h1>
              <p className="text-[10px] text-gray-400 -mt-0.5 tracking-wider">{t('header.subtitle')}</p>
            </div>
          </Link>
          <nav className="flex items-center gap-4 sm:gap-6">
            <Link to="/" className="hidden sm:block text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors">
              {t('header.nav.games')}
            </Link>
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:block text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors"
            >
              {t('header.nav.about')}
            </a>
            {/* Language Toggle */}
            <button
              onClick={() => setLang(lang === 'zh' ? 'en' : 'zh')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium bg-gray-100 text-gray-600 hover:bg-blue-50 hover:text-blue-600 transition-all"
              title={lang === 'zh' ? 'Switch to English' : '切换到中文'}
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129" />
              </svg>
              {lang === 'zh' ? 'EN' : '中文'}
            </button>
          </nav>
        </div>
      </div>
    </header>
  )
}
