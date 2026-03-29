import { useState } from 'react'
import type { GameResult } from '../types'
import { motion, AnimatePresence } from 'framer-motion'
import { Trophy, PartyPopper, ThumbsUp, Flame, ChevronDown, ChevronUp, CircleX, CircleCheck, Lightbulb } from 'lucide-react'
import { useLanguage } from '../i18n/LanguageContext'

interface Props {
  result: GameResult
  gameName: string
  onRestart: () => void
  onExit: () => void
}

export default function GameResultScreen({ result, gameName, onRestart, onExit }: Props) {
  const { t } = useLanguage()
  const [showWrongAnswers, setShowWrongAnswers] = useState(false)

  const wrongAnswers = result.wrongAnswers ?? []
  const hasWrongAnswers = wrongAnswers.length > 0

  const getResultIcon = () => {
    const iconClass = "mx-auto"
    if (result.accuracy >= 90) return <Trophy className={iconClass} size={64} strokeWidth={1.5} color="#EAB308" />
    if (result.accuracy >= 70) return <PartyPopper className={iconClass} size={64} strokeWidth={1.5} color="#8B5CF6" />
    if (result.accuracy >= 50) return <ThumbsUp className={iconClass} size={64} strokeWidth={1.5} color="#3B82F6" />
    return <Flame className={iconClass} size={64} strokeWidth={1.5} color="#F97316" />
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
        className="bg-white rounded-3xl shadow-2xl p-8 max-w-lg w-full"
      >
        {/* 图标 */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: 'spring' }}
          className="mb-4 text-center"
        >
          {getResultIcon()}
        </motion.div>

        <h2 className="text-2xl font-bold text-gray-900 mb-2 text-center">{t('result.title').replace('{name}', gameName)}</h2>
        <p className="text-lg text-gray-600 mb-6 text-center">{getMessage()}</p>

        {/* 统计卡片 */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-blue-50 rounded-xl p-4 text-center">
            <p className="text-sm text-blue-600 mb-1">{t('result.score')}</p>
            <p className="text-3xl font-bold text-blue-700">{result.score}</p>
          </div>
          <div className="bg-green-50 rounded-xl p-4 text-center">
            <p className="text-sm text-green-600 mb-1">{t('result.accuracy')}</p>
            <p className="text-3xl font-bold text-green-700">{Math.round(result.accuracy)}%</p>
          </div>
          <div className="bg-purple-50 rounded-xl p-4 text-center">
            <p className="text-sm text-purple-600 mb-1">{t('result.correct')}</p>
            <p className="text-3xl font-bold text-purple-700">{result.correctCount}/{result.totalQuestions}</p>
          </div>
          <div className="bg-orange-50 rounded-xl p-4 text-center">
            <p className="text-sm text-orange-600 mb-1">{t('result.time')}</p>
            <p className="text-3xl font-bold text-orange-700">{formatTime(result.timeSpent)}</p>
          </div>
        </div>

        {/* 错题查看按钮 */}
        {hasWrongAnswers && (
          <motion.button
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            onClick={() => setShowWrongAnswers(!showWrongAnswers)}
            className="w-full mb-4 flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 transition-colors font-medium border border-red-100"
          >
            <CircleX size={18} />
            {t('result.wrongAnswers').replace('{count}', String(wrongAnswers.length))}
            {showWrongAnswers ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
          </motion.button>
        )}

        {/* 错题面板 */}
        <AnimatePresence>
          {showWrongAnswers && hasWrongAnswers && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="overflow-hidden mb-4"
            >
              <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                {wrongAnswers.map((wa, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="bg-gray-50 rounded-xl p-4 border border-gray-100"
                  >
                    {/* 题目 */}
                    <p className="font-medium text-gray-800 mb-2 text-sm leading-relaxed">
                      <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-gray-200 text-gray-600 text-xs mr-1.5 font-bold">
                        {i + 1}
                      </span>
                      {wa.question}
                    </p>

                    {/* 你的答案 vs 正确答案 */}
                    <div className="flex flex-col gap-1.5 text-sm">
                      <div className="flex items-start gap-2">
                        <CircleX size={15} className="text-red-400 mt-0.5 shrink-0" />
                        <span className="text-red-600">
                          <span className="text-gray-500">{t('result.yourAnswer')}</span>{' '}
                          <span className="font-medium">{wa.userAnswer || t('result.noAnswer')}</span>
                        </span>
                      </div>
                      <div className="flex items-start gap-2">
                        <CircleCheck size={15} className="text-green-500 mt-0.5 shrink-0" />
                        <span className="text-green-700">
                          <span className="text-gray-500">{t('result.correctAnswerLabel')}</span>{' '}
                          <span className="font-medium">{wa.correctAnswer}</span>
                        </span>
                      </div>
                    </div>

                    {/* 解析 */}
                    {wa.explanation && (
                      <div className="mt-2 flex items-start gap-1.5 text-xs text-blue-600 bg-blue-50 rounded-lg p-2.5">
                        <Lightbulb size={13} className="shrink-0 mt-0.5" />
                        <span>{wa.explanation}</span>
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 操作按钮 */}
        <div className="flex flex-col gap-3">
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
              {t('result.backDetail')}
            </button>
          </div>
          <a
            href={`${import.meta.env.BASE_URL}`}
            className="text-center text-sm text-gray-400 hover:text-blue-600 transition-colors py-1.5"
          >
            ← {t('result.backLobby')}
          </a>
        </div>
      </motion.div>
    </div>
  )
}
