import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { GameProps } from './types'
import type { FillBlankQuestion, GameResult, WrongAnswer } from '../types'
import GameHeader from './GameHeader'
import GameResultScreen from './GameResultScreen'
import { useLanguage } from '../i18n/LanguageContext'

export default function FillBlankGame({ bank, game, onExit }: GameProps) {
  const { t } = useLanguage()
  const gameName = t(`game.${game.id}.name`)
  const questions = bank.questions as FillBlankQuestion[]
  const [currentIndex, setCurrentIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [correctCount, setCorrectCount] = useState(0)
  const [input, setInput] = useState('')
  const [answered, setAnswered] = useState(false)
  const [isCorrect, setIsCorrect] = useState(false)
  const [finished, setFinished] = useState(false)
  const [startTime, setStartTime] = useState(Date.now())
  const [timeLeft, setTimeLeft] = useState(20)
  const [showHint, setShowHint] = useState(false)
  const [streak, setStreak] = useState(0)
  const [wrongAnswers, setWrongAnswers] = useState<WrongAnswer[]>([])

  const currentQ = questions[currentIndex]

  useEffect(() => {
    if (answered || finished) return
    if (timeLeft <= 0) {
      handleSubmit()
      return
    }
    const timer = setTimeout(() => setTimeLeft(t => t - 1), 1000)
    return () => clearTimeout(timer)
  }, [answered, finished, timeLeft])

  const handleSubmit = () => {
    if (answered) return
    setAnswered(true)
    const correct = input.trim().toLowerCase() === currentQ.answer.trim().toLowerCase()
    setIsCorrect(correct)
    if (correct) {
      const bonus = Math.min(streak, 5) * 5
      setScore(s => s + 15 + bonus)
      setCorrectCount(c => c + 1)
      setStreak(s => s + 1)
    } else {
      setStreak(0)
      setWrongAnswers(prev => [...prev, {
        question: currentQ.sentence,
        userAnswer: input.trim(),
        correctAnswer: currentQ.answer,
      }])
    }
  }

  const handleNext = () => {
    if (currentIndex + 1 >= questions.length) {
      setFinished(true)
    } else {
      setCurrentIndex(i => i + 1)
      setInput('')
      setAnswered(false)
      setIsCorrect(false)
      setTimeLeft(20)
      setShowHint(false)
    }
  }

  if (finished) {
    const result: GameResult = {
      score,
      totalQuestions: questions.length,
      correctCount,
      timeSpent: Math.round((Date.now() - startTime) / 1000),
      accuracy: Math.round((correctCount / questions.length) * 100),
      wrongAnswers,
    }
    return (
      <GameResultScreen
        result={result}
        gameName={gameName}
        onRestart={() => {
          setCurrentIndex(0); setScore(0); setCorrectCount(0); setInput('');
          setAnswered(false); setIsCorrect(false); setTimeLeft(20); setShowHint(false); setStreak(0); setWrongAnswers([]);
          setStartTime(Date.now());
        }}
        onExit={onExit}
      />
    )
  }

  // 渲染句子，将 ___ 替换成输入框效果
  const parts = currentQ.sentence.split('___')

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 to-blue-100">
      <GameHeader
        gameName={gameName}
        gameId={game.id}
        score={score}
        current={currentIndex + 1}
        total={questions.length}
        onExit={onExit}
      />
      <div className="max-w-2xl mx-auto px-4 pt-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentIndex}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-6"
          >
            {/* 句子展示 */}
            <div className="bg-white rounded-2xl shadow-lg p-8">
              <p className="text-xl font-medium text-gray-900 leading-relaxed flex flex-wrap items-center gap-1">
                {parts.map((part, i) => (
                  <span key={i}>
                    {part}
                    {i < parts.length - 1 && (
                      <span className={`inline-block min-w-[100px] border-b-2 mx-1 px-2 py-0.5 text-center font-bold ${
                        answered
                          ? isCorrect ? 'border-green-500 text-green-600' : 'border-red-500 text-red-600'
                          : 'border-blue-400 text-blue-600'
                      }`}>
                        {answered ? (isCorrect ? input : currentQ.answer) : input || '___'}
                      </span>
                    )}
                  </span>
                ))}
              </p>
            </div>

            {/* 输入区 */}
            {!answered ? (
              <div className="space-y-4">
                <div className="flex gap-3">
                  <input
                    type="text"
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleSubmit()}
                    placeholder={t('game.input.placeholder')}
                    autoFocus
                    className="flex-1 px-5 py-3 border-2 border-gray-200 rounded-xl text-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                  />
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleSubmit}
                    className="px-6 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-colors"
                  >
                    {t('game.submit')}
                  </motion.button>
                </div>
                {currentQ.hint && (
                  <button
                    onClick={() => setShowHint(true)}
                    className="text-sm text-gray-400 hover:text-blue-600 transition-colors"
                  >
                    {showHint ? t('game.hint.with').replace('{hint}', currentQ.hint!) : t('game.hint.click')}
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className={`p-5 rounded-xl text-center text-lg font-bold ${
                    isCorrect
                      ? 'bg-green-50 text-green-700 border border-green-200'
                      : 'bg-red-50 text-red-700 border border-red-200'
                  }`}
                >
                  {isCorrect ? t('game.correct.answer') : t('game.wrong.answer').replace('{answer}', currentQ.answer)}
                </motion.div>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleNext}
                  className="w-full py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-colors"
                >
                  {currentIndex + 1 >= questions.length ? t('game.viewResult') : t('game.next')}
                </motion.button>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}
