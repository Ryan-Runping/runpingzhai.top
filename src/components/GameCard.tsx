import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import type { GameTemplate } from '../types'
import { useLanguage } from '../i18n/LanguageContext'

interface Props {
  game: GameTemplate
  index: number
}

export default function GameCard({ game, index }: Props) {
  const { t, d } = useLanguage()

  const gameName = t(`game.${game.id}.name`)
  const gameDesc = t(`game.${game.id}.desc`)

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.4 }}
    >
      <Link
        to={`/game/${game.id}`}
        className="group block bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 hover:border-transparent hover:-translate-y-1"
      >
        {/* 卡片顶部彩色区域 */}
        <div className={`h-36 bg-gradient-to-br ${game.bgGradient} flex items-center justify-center relative overflow-hidden`}>
          <div className="absolute -top-6 -right-6 w-24 h-24 bg-white/10 rounded-full" />
          <div className="absolute -bottom-8 -left-8 w-32 h-32 bg-white/10 rounded-full" />
          <span className="text-6xl group-hover:scale-110 transition-transform duration-300 relative z-10 drop-shadow-lg">
            {game.icon}
          </span>
        </div>
        {/* 卡片内容 */}
        <div className="p-5">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-lg font-bold text-gray-900 group-hover:text-blue-600 transition-colors">
              {gameName}
            </h3>
            <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${
              game.category === '竞技'
                ? 'bg-red-50 text-red-600'
                : game.category === '练习'
                ? 'bg-blue-50 text-blue-600'
                : 'bg-amber-50 text-amber-600'
            }`}>
              {d(game.category)}
            </span>
          </div>
          <p className="text-sm text-gray-500 leading-relaxed line-clamp-2">
            {gameDesc}
          </p>
          <div className="flex items-center gap-2 mt-3 flex-wrap">
            {game.subjects.slice(0, 3).map(s => (
              <span key={s} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-md">
                {d(s)}
              </span>
            ))}
            {game.subjects.length > 3 && (
              <span className="text-xs text-gray-400">+{game.subjects.length - 3}</span>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  )
}
