import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from 'react'
import { zhCN } from './zh-CN'
import { enUS } from './en-US'

export type Lang = 'zh' | 'en'

export type TranslationDict = { [K in keyof typeof zhCN]: string }

interface LanguageContextValue {
  lang: Lang
  setLang: (lang: Lang) => void
  t: (key: string) => string
  /** Get display name for Subject/GradeLevel/GameCategory Chinese values */
  d: (value: string) => string
}

const translations: Record<Lang, TranslationDict> = {
  zh: zhCN,
  en: enUS,
}

// Display name mappings for type values that stay as Chinese internally
const displayNames: Record<Lang, Record<string, string>> = {
  zh: {
    '全部': '全部',
    '语文': '语文',
    '数学': '数学',
    '英语': '英语',
    '理科': '理科',
    '小学': '小学',
    '初中': '初中',
    '高中': '高中',
    '竞技': '竞技',
    '练习': '练习',
    '趣味': '趣味',
  },
  en: {
    '全部': 'All',
    '语文': 'Chinese',
    '数学': 'Math',
    '英语': 'English',
    '理科': 'Science',
    '小学': 'Primary',
    '初中': 'Middle',
    '高中': 'High',
    '竞技': 'Competitive',
    '练习': 'Practice',
    '趣味': 'Fun',
  },
}

const LanguageContext = createContext<LanguageContextValue | null>(null)

const STORAGE_KEY = 'site-lang'

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'zh' || saved === 'en') return saved
    return 'zh'
  })

  const setLang = useCallback((newLang: Lang) => {
    setLangState(newLang)
    localStorage.setItem(STORAGE_KEY, newLang)
    document.documentElement.lang = newLang === 'zh' ? 'zh-CN' : 'en'
  }, [])

  // Sync lang from storage (cross-tab)
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && (e.newValue === 'zh' || e.newValue === 'en')) {
        setLangState(e.newValue)
      }
    }
    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [])

  // Set initial html lang
  useEffect(() => {
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en'
  }, [lang])

  const t = useCallback((key: string): string => {
    const dict = translations[lang] as Record<string, string>
    return dict[key] ?? key
  }, [lang])

  const d = useCallback((value: string): string => {
    return displayNames[lang][value] ?? value
  }, [lang])

  return (
    <LanguageContext.Provider value={{ lang, setLang, t, d }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const ctx = useContext(LanguageContext)
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider')
  return ctx
}
