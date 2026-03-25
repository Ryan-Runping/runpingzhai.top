import type { GameResult } from '../types'
import { motion } from 'framer-motion'
import { useLanguage } from '../i18n/LanguageContext'

interface Props {
  result: GameResult
  gameName: string
  onRestart: () => void
  onExit: () => void
}

export default function GameResultScreen({ result, gameName, onRestart, onExit }: Props) {
  const { t } = useLanguage()

  const getEmoji = () => {
    if (result.accuracy >= 90) return '🏆'
    if (result.accuracy >= 70) return '🎉'
    if (result.accuracy >= 50) return '👍'
    return '💪'
  }

  const getMessage = () => {
    if (result.accuracy >= 90) return t('result.msg.perfect')
    if (result.accuracy >= 70) return t('result.msg.good')
    if (result.accuracy >= 50) return t('result.msg.ok')
    return t('result.msg.low')
  }

  const formatTime = (seconds: number) => {
    const min = Math.floor(seconds / 60)
    const sec = seconds % 60
    return min > 0
      ? t('result.time.min').replace('{min}', String(min)).replace('{sec}', String(sec))
      : t('result.time.sec').replace('{sec}', String(sec))
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-purple-50 p-4">
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', damping: 20 }}
        className="bg-white rounded-3xl shadow-2xl p-8 max-w-md w-full text-center"
      >
        <motion.span
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: 'spring' }}
          className="text-7xl block mb-4"
        >
          {getEmoji()}
        </motion.span>

        <h2 className="text-2xl font-bold text-gray-900 mb-2">{t('result.title').replace('{name}', gameName)}</h2>
        <p className="text-lg text-gray-600 mb-6">{getMessage()}</p>

        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="bg-blue-50 rounded-xl p-4">
            <p className="text-sm text-blue-600 mb-1">{t('result.score')}</p>
            <p className="text-3xl font-bold text-blue-700">{result.score}</p>
          </div>
          <div className="bg-green-50 rounded-xl p-4">
            <p className="text-sm text-green-600 mb-1">{t('result.accuracy')}</p>
            <p className="text-3xl font-bold text-green-700">{Math.round(result.accuracy)}%</p>
          </div>
          <div className="bg-purple-50 rounded-xl p-4">
            <p className="text-sm text-purple-600 mb-1">{t('result.correct')}</p>
            <p className="text-3xl font-bold text-purple-700">{result.correctCount}/{result.totalQuestions}</p>
          </div>
          <div className="bg-orange-50 rounded-xl p-4">
            <p className="text-sm text-orange-600 mb-1">{t('result.time')}</p>
            <p className="text-3xl font-bold text-orange-700">{formatTime(result.timeSpent)}</p>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={onRestart}
            className="flex-1 bg-blue-600 text-white py-3 rounded-xl font-semibold hover:bg-blue-700 transition-colors shadow-lg shadow-blue-500/20"
          >
            {t('result.restart')}
          </button>
          <button
            onClick={onExit}
            className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-xl font-semibold hover:bg-gray-200 transition-colors"
          >
            {t('result.back')}
          </button>
        </div>
      </motion.div>
    </div>
  )
}
