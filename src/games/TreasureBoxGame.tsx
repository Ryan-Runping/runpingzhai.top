import { useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { GameProps } from './types'
import type { TreasureBoxQuestion, GameResult } from '../types'
import GameResultScreen from './GameResultScreen'
import { useLanguage } from '../i18n/LanguageContext'

export default function TreasureBoxGame({ bank, game, onExit }: GameProps) {
  const { t } = useLanguage()
  const gameName = t(`game.${game.id}.name`)
  const questions = bank.questions as TreasureBoxQuestion[]
  const [openedBoxes, setOpenedBoxes] = useState<Set<number>>(new Set())
  const [currentBox, setCurrentBox] = useState<number | null>(null)
  const [showAnswer, setShowAnswer] = useState(false)
  const [userAnswer, setUserAnswer] = useState('')
  const [score, setScore] = useState(0)
  const [correctCount, setCorrectCount] = useState(0)
  const [finished, setFinished] = useState(false)
  const [startTime] = useState(Date.now())
  const [feedback, setFeedback] = useState<string | null>(null)

  const boxEmojis = ['🎁', '📦', '🧧', '💎', '🏆', '⭐', '🎪', '🎲', '🎯']

  const handleOpenBox = useCallback((index: number) => {
    if (openedBoxes.has(index) || currentBox !== null) return
    setCurrentBox(index)
    setUserAnswer('')
    setShowAnswer(false)
    setFeedback(null)
  }, [openedBoxes, currentBox])

  const handleSubmit = useCallback(() => {
    if (currentBox === null) return
    const q = questions[currentBox]
    const isCorrect = userAnswer.trim().toLowerCase().includes(q.answer.toLowerCase()) ||
      q.answer.toLowerCase().includes(userAnswer.trim().toLowerCase())

    if (isCorrect) {
      setScore(s => s + q.points)
      setCorrectCount(c => c + 1)
      setFeedback(t('game.correct.answer'))
    } else {
      setFeedback(t('treasure.wrong').replace('{answer}', q.answer))
    }

    setShowAnswer(true)
    setOpenedBoxes(prev => new Set(prev).add(currentBox))

    setTimeout(() => {
      setCurrentBox(null)
      setFeedback(null)
      if (openedBoxes.size + 1 >= questions.length) {
        setFinished(true)
      }
    }, 2000)
  }, [currentBox, questions, userAnswer, openedBoxes.size])

  if (finished) {
    const result: GameResult = {
      score,
      totalQuestions: questions.length,
      correctCount,
      timeSpent: Math.round((Date.now() - startTime) / 1000),
      accuracy: (correctCount / questions.length) * 100,
    }
    return (
      <GameResultScreen
        result={result}
        gameName={gameName}
        onRestart={() => {
          setOpenedBoxes(new Set())
          setCurrentBox(null)
          setShowAnswer(false)
          setScore(0)
          setCorrectCount(0)
          setFinished(false)
          setFeedback(null)
        }}
        onExit={onExit}
      />
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-50 to-orange-50">
      {/* 头部 */}
      <div className="bg-white shadow-sm border-b border-gray-100 sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={onExit} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <svg className="w-5 h-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <span className="text-2xl">{game.icon}</span>
            <span className="font-semibold text-gray-800">{gameName}</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 bg-yellow-50 px-3 py-1.5 rounded-lg">
              <span className="text-sm text-yellow-600">{t('game.score')}</span>
              <span className="font-bold text-yellow-700">{score}</span>
            </div>
            <div className="text-sm text-gray-500">
              {openedBoxes.size} / {questions.length}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        <p className="text-center text-gray-500 mb-8 text-lg">{t('treasure.instruction')}</p>

        {/* 宝箱网格 */}
        <div className="grid grid-cols-3 gap-4 max-w-lg mx-auto mb-8">
          {questions.map((q, i) => (
            <motion.button
              key={i}
              onClick={() => handleOpenBox(i)}
              whileHover={!openedBoxes.has(i) ? { scale: 1.1, rotate: [0, -5, 5, 0] } : {}}
              whileTap={!openedBoxes.has(i) ? { scale: 0.9 } : {}}
              disabled={openedBoxes.has(i) || currentBox !== null}
              className={`aspect-square rounded-2xl flex flex-col items-center justify-center text-4xl transition-all ${
                openedBoxes.has(i)
                  ? 'bg-gray-100 border-2 border-gray-200 opacity-50'
                  : currentBox === i
                  ? 'bg-yellow-100 border-2 border-yellow-400 shadow-xl'
                  : 'bg-gradient-to-br from-yellow-400 to-orange-500 border-2 border-yellow-300 shadow-lg cursor-pointer hover:shadow-xl'
              }`}
            >
              <span>{openedBoxes.has(i) ? '✅' : boxEmojis[i % boxEmojis.length]}</span>
              <span className="text-xs mt-1 font-medium text-white/80">
                {openedBoxes.has(i) ? '' : t('treasure.points').replace('{points}', String(q.points))}
              </span>
            </motion.button>
          ))}
        </div>

        {/* 弹出的题目 */}
        <AnimatePresence>
          {currentBox !== null && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: 30 }}
              className="bg-white rounded-2xl shadow-2xl p-8 max-w-md mx-auto"
            >
              <div className="text-center">
                <span className="text-3xl block mb-3">🎯</span>
                <p className="text-xl font-bold text-gray-900 mb-4">{questions[currentBox].question}</p>

                {questions[currentBox].hint && !showAnswer && (
                  <p className="text-sm text-gray-400 mb-4">{t('game.hint.with').replace('{hint}', questions[currentBox].hint!)}</p>
                )}

                {!showAnswer ? (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={userAnswer}
                      onChange={e => setUserAnswer(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && handleSubmit()}
                      placeholder={t('game.input.placeholder')}
                      className="flex-1 px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-yellow-400 text-lg"
                      autoFocus
                    />
                    <button
                      onClick={handleSubmit}
                      className="px-6 py-3 bg-yellow-500 text-white rounded-xl font-bold hover:bg-yellow-600 transition-colors"
                    >
                      {t('game.submit')}
                    </button>
                  </div>
                ) : (
                  <motion.p
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className={`text-xl font-bold ${feedback?.startsWith('🎉') ? 'text-green-600' : 'text-red-500'}`}
                  >
                    {feedback}
                  </motion.p>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
