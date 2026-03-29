import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { SearchX } from 'lucide-react'
import GameCard from '../components/GameCard'
import FilterBar from '../components/FilterBar'
import { gameTemplates } from '../data/gameTemplates'
import type { FilterState } from '../types'
import { useLanguage } from '../i18n/LanguageContext'

export default function HomePage() {
  const { t } = useLanguage()
  const [filters, setFilters] = useState<FilterState>({
    subject: '全部',
    gradeLevel: '全部',
    category: '全部',
    search: '',
  })

  const filteredGames = useMemo(() => {
    return gameTemplates.filter(game => {
      if (filters.search) {
        const q = filters.search.toLowerCase()
        const localName = t(`game.${game.id}.name`).toLowerCase()
        const localDesc = t(`game.${game.id}.desc`).toLowerCase()
        if (!game.name.includes(filters.search) && !game.description.includes(filters.search)
          && !localName.includes(q) && !localDesc.includes(q)) {
          return false
        }
      }
      if (filters.subject !== '全部' && !game.subjects.includes(filters.subject as never)) {
        return false
      }
      if (filters.gradeLevel !== '全部' && !game.gradeLevels.includes(filters.gradeLevel as never)) {
        return false
      }
      if (filters.category !== '全部' && game.category !== filters.category) {
        return false
      }
      return true
    })
  }, [filters, t])

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Hero 区域 */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-10"
      >
        <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3">
          {t('home.hero.title.prefix')}
          <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">{t('home.hero.title.highlight')}</span>
        </h2>
        <p className="text-gray-500 text-lg max-w-2xl mx-auto">
          {t('home.hero.desc').replace('{count}', String(gameTemplates.length))}
        </p>
      </motion.div>

      {/* 筛选栏 */}
      <div className="mb-8">
        <FilterBar filters={filters} onChange={setFilters} />
      </div>

      {/* 游戏列表 */}
      {filteredGames.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredGames.map((game, i) => (
            <GameCard key={game.id} game={game} index={i} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20">
          <SearchX className="mx-auto mb-4 text-gray-300" size={56} />
          <p className="text-gray-500 text-lg">{t('home.empty.text')}</p>
          <button
            onClick={() => setFilters({ subject: '全部', gradeLevel: '全部', category: '全部', search: '' })}
            className="mt-4 text-blue-600 hover:text-blue-700 text-sm font-medium"
          >
            {t('home.empty.clear')}
          </button>
        </div>
      )}
    </div>
  )
}
